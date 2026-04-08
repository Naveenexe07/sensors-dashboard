from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from datetime import datetime

class SensorReadingBase(BaseModel):
    time: datetime
    sensor_id: str
    value: float

class SensorReadingCreate(SensorReadingBase):
    pass

class SensorReadingResponse(SensorReadingBase):
    model_config = ConfigDict(from_attributes=True)

class SensorStateBase(BaseModel):
    current_value: float
    status: str
    reconstruction_error: float = 0.0
    failure_type: Optional[str] = None
    failed_at: Optional[datetime] = None

class SensorBase(BaseModel):
    id: str
    name: str
    unit: str
    zone: str
    nominal_min: float
    nominal_max: float

class SensorCreate(SensorBase):
    pass

class SensorResponse(SensorBase):
    state: Optional[SensorStateBase] = None
    model_config = ConfigDict(from_attributes=True)

class AnomalyAlertBase(BaseModel):
    id: str
    timestamp: datetime
    severity: str
    sensor_id: str
    message: str
    reconstruction_error: float
    type: str

class AnomalyAlertCreate(AnomalyAlertBase):
    pass

class AnomalyAlertResponse(AnomalyAlertBase):
    model_config = ConfigDict(from_attributes=True)
