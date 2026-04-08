from sqlalchemy import Column, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

class Zone(Base):
    __tablename__ = "zones"
    id = Column(String(50), primary_key=True)
    name = Column(String(255), nullable=False)
    description = Column(Text)

class Sensor(Base):
    __tablename__ = "sensors"
    id = Column(String(50), primary_key=True)
    name = Column(String(255), nullable=False)
    unit = Column(String(50), nullable=False)
    zone = Column(String(50), nullable=False)
    nominal_min = Column(Float, nullable=False)
    nominal_max = Column(Float, nullable=False)
    created_at = Column(DateTime(timezone=True), default=datetime.utcnow)

class SensorState(Base):
    __tablename__ = "sensor_states"
    sensor_id = Column(String(50), ForeignKey("sensors.id", ondelete="CASCADE"), primary_key=True)
    current_value = Column(Float, nullable=False)
    status = Column(String(50), nullable=False)
    reconstruction_error = Column(Float, default=0.0)
    failure_type = Column(String(50), nullable=True)
    failed_at = Column(DateTime(timezone=True), nullable=True)
    last_updated = Column(DateTime(timezone=True), default=datetime.utcnow, onupdate=datetime.utcnow)

class SensorReading(Base):
    __tablename__ = "sensor_readings"
    time = Column(DateTime(timezone=True), primary_key=True)  # Primary key requirement for SQLAlchemy (composite basically)
    sensor_id = Column(String(50), ForeignKey("sensors.id", ondelete="CASCADE"), primary_key=True)
    value = Column(Float, nullable=False)

class AnomalyAlert(Base):
    __tablename__ = "anomaly_alerts"
    id = Column(String(100), primary_key=True)
    timestamp = Column(DateTime(timezone=True), nullable=False)
    severity = Column(String(50), nullable=False)
    sensor_id = Column(String(50), ForeignKey("sensors.id", ondelete="CASCADE"), nullable=False)
    message = Column(Text, nullable=False)
    reconstruction_error = Column(Float, nullable=False)
    type = Column(String(50), nullable=False)
