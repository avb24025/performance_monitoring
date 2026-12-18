import json
import logging
from typing import Optional, List, Dict, Any
from groq import Groq
from app.config import get_settings

logger = logging.getLogger(__name__)


def build_prompt(
    employee_name: str,
    output_quality: int,
    attendance: int,
    teamwork: int,
    overall_score: float,
    manager_comment: str,
    previous_reviews: List[Dict[str, Any]],
) -> str:
    trend_text = ""
    if previous_reviews:
        trend_lines = []
        for r in previous_reviews[-3:]:  # last 3 reviews max
            month = r.get("review_month", "")[:7]
            prev_score = r.get("overall_score", 0)
            trend_lines.append(f"  - {month}: overall {prev_score:.1f}/5")
        trend_text = "\nPrevious reviews (oldest to newest):\n" + "\n".join(trend_lines)

    return f"""You are a professional HR performance coach. Analyze the following employee performance review and generate structured insights.

Employee: {employee_name}
Current Review:
  - Output Quality: {output_quality}/5
  - Attendance: {attendance}/5
  - Teamwork: {teamwork}/5
  - Overall Score: {overall_score:.2f}/5
  - Manager Comment: "{manager_comment}"{trend_text}

Generate a JSON response with this exact structure:
{{
  "summary": "One or two sentence professional summary of overall performance.",
  "strengths": ["strength 1", "strength 2"],
  "improvement_areas": ["area 1", "area 2"],
  "action_plan": ["action 1", "action 2", "action 3"]
}}

Rules:
- Base insights only on the scores and manager comment provided.
- If previous reviews exist, mention performance trends in the summary.
- Do not invent achievements not mentioned by the manager.
- Do not change or override the given scores.
- Keep all feedback professional, constructive, and specific.
- Return only valid JSON, no extra text."""


def improve_comment(
    employee_name: str,
    output_quality: int,
    attendance: int,
    teamwork: int,
    raw_comment: str,
) -> Optional[str]:
    """
    Rewrites a rough manager comment into a professional, specific,
    and constructive performance note.
    """
    try:
        settings = get_settings()
        client = Groq(api_key=settings.groq_api_key)

        prompt = f"""You are an expert HR writing assistant. A manager has written a rough performance comment for an employee. Rewrite it to be professional, specific, and constructive — suitable for a formal performance review.

Employee: {employee_name}
Scores this month:
  - Output Quality: {output_quality}/5
  - Attendance:     {attendance}/5
  - Teamwork:       {teamwork}/5

Manager's rough comment:
"{raw_comment}"

Rules:
- Keep the same meaning and sentiment as the original comment.
- Make it professional, clear, and constructive.
- Reference the scores naturally where relevant.
- Do NOT invent facts not implied by the original comment.
- Write 2-4 sentences only.
- Return only the rewritten comment text, no labels, no quotes, no extra explanation."""

        response = client.chat.completions.create(
            model=settings.groq_model,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.5,
            max_tokens=200,
        )

        improved = response.choices[0].message.content.strip()
        # Strip surrounding quotes if model added them
        if improved.startswith('"') and improved.endswith('"'):
            improved = improved[1:-1].strip()
        return improved

    except Exception as e:
        logger.error(f"Comment improvement failed: {e}")
        return None


def generate_insights(
    employee_name: str,
    output_quality: int,
    attendance: int,
    teamwork: int,
    overall_score: float,
    manager_comment: str,
    previous_reviews: List[Dict[str, Any]],
) -> Optional[Dict[str, Any]]:
    try:
        settings = get_settings()
        client = Groq(api_key=settings.groq_api_key)

        prompt = build_prompt(
            employee_name,
            output_quality,
            attendance,
            teamwork,
            overall_score,
            manager_comment,
            previous_reviews,
        )

        response = client.chat.completions.create(
            model=settings.groq_model,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.4,
            max_tokens=600,
        )

        content = response.choices[0].message.content.strip()

        # Strip markdown code fences if present
        if content.startswith("```"):
            lines = content.split("\n")
            content = "\n".join(lines[1:-1] if lines[-1].strip() == "```" else lines[1:])

        insights = json.loads(content)

        # Validate expected keys
        required_keys = {"summary", "strengths", "improvement_areas", "action_plan"}
        if not required_keys.issubset(insights.keys()):
            raise ValueError(f"Missing keys in AI response: {required_keys - insights.keys()}")

        return insights

    except Exception as e:
        logger.error(f"AI insights generation failed: {e}")
        return None
