from pydantic import BaseModel
class sfModel(BaseModel):
    code: list[str]
    level: int