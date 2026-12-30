"""The replaceable step that turns an image into a result."""

from typing import Protocol

from pydantic import BaseModel


class AnalysisError(Exception):
    """The analysis could not produce a result."""


class AnalysisResult(BaseModel):
    subject: str
    answer: str
    source: str | None
    uncertain: bool
    demo: bool


class Analyzer(Protocol):
    async def analyze(self, image: bytes, media_type: str) -> AnalysisResult: ...


class DemoAnalyzer:
    """Returns a fixed result, so the app can be tried without any model."""

    async def analyze(self, image: bytes, media_type: str) -> AnalysisResult:
        return AnalysisResult(
            subject="Sujet de démonstration",
            answer="Ce résultat est fictif : aucun modèle n'est raccordé.",
            source=None,
            uncertain=False,
            demo=True,
        )
