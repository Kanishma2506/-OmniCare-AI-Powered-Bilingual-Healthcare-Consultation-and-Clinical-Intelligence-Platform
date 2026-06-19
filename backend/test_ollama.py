import httpx
import json

# Test with CPU-only mode (set num_gpu to 0)
r = httpx.post(
    "http://localhost:11434/api/chat",
    json={
        "model": "gemma4:e2b",
        "messages": [{"role": "user", "content": "Say hello"}],
        "stream": False,
        "options": {"num_predict": 20, "num_gpu": 0}
    },
    timeout=300
)
data = r.json()
print("Response:")
print(json.dumps(data, indent=2, default=str)[:1500])
