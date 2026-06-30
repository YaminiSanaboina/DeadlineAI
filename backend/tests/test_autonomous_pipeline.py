from app.services.ai_service import AIService


def test_ai_service_returns_autonomous_agent_fields() -> None:
    service = AIService()
    response = service.process_input(
        "I have a final exam on Friday and need to finish my project and prepare for an interview.",
        days_ahead=3,
    )

    assert response.context_analysis.detected_context
    assert response.workload_analysis.total_hours >= 0
    assert response.workload_analysis.urgency_score >= 0
    assert response.decisions
    assert response.schedule.planned_days
