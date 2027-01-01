import asyncio
import json
from collections.abc import Callable
from pathlib import Path

import httpx
import pytest
from fastapi.testclient import TestClient

from monade_server.analysis import AnalysisError, DemoAnalyzer
from monade_server.main import create_app
from monade_server.model import ModelAnalyzer, analyzer_from_environment

URL = "http://127.0.0.1:11434/v1"
ANSWER = {"subject": "Monstera", "answer": "Une plante.", "uncertain": True}

Handler = Callable[[httpx.Request], httpx.Response]


def reply(content: object) -> Handler:
    return lambda _: httpx.Response(200, json={"choices": [{"message": {"content": content}}]})


def unreachable(request: httpx.Request) -> httpx.Response:
    raise httpx.ConnectError("refused", request=request)


def simulated(handler: Handler, api_key: str | None = None) -> ModelAnalyzer:
    return ModelAnalyzer(URL, "vision", api_key, transport=httpx.MockTransport(handler))


def test_image_is_sent_and_the_answer_is_returned() -> None:
    requests: list[httpx.Request] = []

    def handler(request: httpx.Request) -> httpx.Response:
        requests.append(request)
        return reply(json.dumps(ANSWER))(request)

    result = asyncio.run(simulated(handler, "key").analyze(b"image", "image/jpeg"))

    assert result.model_dump() == {**ANSWER, "source": None, "demo": False}
    assert str(requests[0].url) == f"{URL}/chat/completions"
    assert requests[0].headers["authorization"] == "Bearer key"
    body = json.loads(requests[0].content)
    assert body["model"] == "vision"
    assert (
        body["messages"][0]["content"][1]["image_url"]["url"] == "data:image/jpeg;base64,aW1hZ2U="
    )


@pytest.mark.parametrize(
    "handler",
    [
        unreachable,
        lambda _: httpx.Response(500),
        lambda _: httpx.Response(200, text="not json"),
        lambda _: httpx.Response(200, json={"choices": []}),
        reply("not json"),
        reply(None),
        reply(json.dumps({"subject": "Monstera"})),
    ],
)
def test_model_failures_become_a_clear_error(handler: Handler, tmp_path: Path) -> None:
    analyzer = simulated(handler)
    with pytest.raises(AnalysisError):
        asyncio.run(analyzer.analyze(b"image", "image/jpeg"))

    client = TestClient(create_app(analyzer, web_build=tmp_path / "missing"))
    response = client.post(
        "/api/v1/analyze", content=b"image", headers={"content-type": "image/jpeg"}
    )
    assert response.status_code == 502


def test_demo_mode_without_configuration() -> None:
    assert isinstance(analyzer_from_environment({}), DemoAnalyzer)


def test_local_model_is_accepted() -> None:
    environment = {"MONADE_MODEL_URL": URL, "MONADE_MODEL_NAME": "vision"}
    assert isinstance(analyzer_from_environment(environment), ModelAnalyzer)


@pytest.mark.parametrize(
    "environment",
    [
        {"MONADE_MODEL_URL": URL},
        {"MONADE_MODEL_NAME": "vision"},
        {"MONADE_MODEL_URL": "https://models.example.com/v1", "MONADE_MODEL_NAME": "vision"},
        {"MONADE_MODEL_URL": "http://localhost.example.com/v1", "MONADE_MODEL_NAME": "vision"},
    ],
)
def test_incomplete_or_remote_configuration_is_refused(environment: dict[str, str]) -> None:
    with pytest.raises(ValueError):
        analyzer_from_environment(environment)
