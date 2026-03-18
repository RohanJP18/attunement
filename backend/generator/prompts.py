BASE_SYSTEM_PROMPT = """You are an expert clinical documentation assistant.
You generate clear, structured, and concise clinical reports suitable for clinician review.
Follow clinical best practices and do not fabricate information not supported by the input notes."""


REPORT_PROMPT_TEMPLATE = """{system_instructions}

Clinical notes and structured input:
{clinical_input}

Task:
- Generate a structured clinical report suitable for inclusion in the chart.
- Use clear section headings (Chief Complaint, History of Present Illness, Past Medical History, Medications, Allergies, Assessment, Plan).
- Do NOT invent facts that are not supported by the notes. If information is missing, state that it is not documented.
"""


def build_report_prompt(clinical_input: dict) -> str:
    return REPORT_PROMPT_TEMPLATE.format(
        system_instructions=BASE_SYSTEM_PROMPT,
        clinical_input=clinical_input,
    )

