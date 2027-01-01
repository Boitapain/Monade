from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from monade_server.analysis import AnalysisResult, DemoAnalyzer
from monade_server.main import MAX_IMAGE_BYTES, create_app

JPEG = {"content-type": "image/jpeg"}


class RecordingAnalyzer:
    def __init__(self) -> None:
        self.received: tuple[bytes, str] | None = None

    async def analyze(self, image: bytes, media_type: str) -> AnalysisResult:
        self.received = (image, media_type)
        return AnalysisResult(
            subject="Subject", answer="Answer", source="Sheet", uncertain=True, demo=False
        )


@pytest.fixture
def client(tmp_path: Path) -> TestClient:
    return TestClient(create_app(DemoAnalyzer(), web_build=tmp_path / "missing"))


def test_health_reports_the_version(client: TestClient) -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"
    assert response.json()["version"]


def test_demo_result_is_flagged_as_demo(client: TestClient) -> None:
    response = client.post("/api/v1/analyze", content=b"image", headers=JPEG)
    assert response.status_code == 200
    assert response.json()["demo"] is True


def test_image_is_passed_to_the_analyzer(tmp_path: Path) -> None:
    analyzer = RecordingAnalyzer()
    client = TestClient(create_app(analyzer, web_build=tmp_path / "missing"))
    response = client.post("/api/v1/analyze", content=b"image", headers=JPEG)
    assert analyzer.received == (b"image", "image/jpeg")
    assert response.json() == {
        "subject": "Subject",
        "answer": "Answer",
        "source": "Sheet",
        "uncertain": True,
        "demo": False,
    }


@pytest.mark.parametrize(
    ("content", "media_type", "status"),
    [
        (b"", "image/jpeg", 400),
        (b"x" * (MAX_IMAGE_BYTES + 1), "image/jpeg", 413),
        (b"text", "text/plain", 415),
    ],
)
def test_invalid_images_are_rejected(
    client: TestClient, content: bytes, media_type: str, status: int
) -> None:
    response = client.post("/api/v1/analyze", content=content, headers={"content-type": media_type})
    assert response.status_code == status


def test_web_app_and_api_share_one_address(tmp_path: Path) -> None:
    (tmp_path / "index.html").write_text("<title>Monade</title>")
    client = TestClient(create_app(DemoAnalyzer(), web_build=tmp_path))
    assert "Monade" in client.get("/").text
    assert client.get("/health").status_code == 200
