"""
AirfareIndex 2.0 — Database Layer (SQLite)
Handles persistent storage for:
- Prediction History
- Fare Alerts
- Saved Routes
- Favorite Airports
"""

import sqlite3
import os
import json
import datetime
import logging

logger = logging.getLogger('AirfareIndex.DB')

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'airfareindex.db')

def get_connection():
    """Returns a SQLite connection with row factory enabled."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Initializes SQLite database tables and indexes."""
    conn = get_connection()
    cursor = conn.cursor()

    # 1. Prediction History
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS prediction_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT NOT NULL,
            origin_code TEXT NOT NULL,
            origin_city TEXT NOT NULL,
            dest_code TEXT NOT NULL,
            dest_city TEXT NOT NULL,
            airline TEXT NOT NULL,
            class TEXT NOT NULL,
            departure_date TEXT NOT NULL,
            days_left INTEGER NOT NULL,
            stops TEXT NOT NULL,
            duration REAL NOT NULL,
            predicted_price REAL NOT NULL,
            currency TEXT NOT NULL DEFAULT 'INR',
            model_used TEXT NOT NULL,
            model_type TEXT NOT NULL
        )
    ''')

    # 2. Fare Alerts
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS fare_alerts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            created_at TEXT NOT NULL,
            origin_code TEXT NOT NULL,
            origin_city TEXT NOT NULL,
            dest_code TEXT NOT NULL,
            dest_city TEXT NOT NULL,
            airline TEXT NOT NULL,
            class TEXT NOT NULL,
            target_price REAL NOT NULL,
            current_estimate REAL NOT NULL,
            departure_date TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'Monitoring Active',
            notification_email TEXT
        )
    ''')

    # 3. Saved Routes
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS saved_routes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            created_at TEXT NOT NULL,
            origin_code TEXT NOT NULL,
            origin_city TEXT NOT NULL,
            dest_code TEXT NOT NULL,
            dest_city TEXT NOT NULL,
            default_airline TEXT,
            default_class TEXT DEFAULT 'Economy',
            notes TEXT
        )
    ''')

    # 4. Favorite Airports
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS favorite_airports (
            code TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            city TEXT NOT NULL,
            country TEXT NOT NULL,
            flag TEXT,
            added_at TEXT NOT NULL
        )
    ''')

    conn.commit()
    conn.close()
    logger.info(f"Database initialized at {DB_PATH}")

# --- Prediction History Helpers ---
def record_prediction(data):
    """Inserts a successful prediction into history."""
    try:
        conn = get_connection()
        cursor = conn.cursor()
        now = datetime.datetime.now().isoformat()
        cursor.execute('''
            INSERT INTO prediction_history (
                timestamp, origin_code, origin_city, dest_code, dest_city,
                airline, class, departure_date, days_left, stops, duration,
                predicted_price, currency, model_used, model_type
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            now,
            data.get('origin_code', ''),
            data.get('origin_city', ''),
            data.get('dest_code', ''),
            data.get('dest_city', ''),
            data.get('airline', ''),
            data.get('class', 'Economy'),
            data.get('departure_date', ''),
            data.get('days_left', 0),
            data.get('stops', 'zero'),
            data.get('duration', 0.0),
            data.get('predicted_price', 0.0),
            data.get('currency', 'INR'),
            data.get('model_used', ''),
            data.get('model_type', '')
        ))
        conn.commit()
        last_id = cursor.lastrowid
        conn.close()
        return last_id
    except Exception as e:
        logger.error(f"Failed to record prediction: {e}")
        return None

def get_prediction_history(limit=50):
    """Retrieves recent predictions."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute('''
        SELECT * FROM prediction_history ORDER BY id DESC LIMIT ?
    ''', (limit,))
    rows = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return rows

def clear_prediction_history():
    """Clears history."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM prediction_history')
    conn.commit()
    conn.close()
    return True

# --- Fare Alerts Helpers ---
def create_fare_alert(data):
    """Creates a new fare alert."""
    conn = get_connection()
    cursor = conn.cursor()
    now = datetime.datetime.now().isoformat()
    cursor.execute('''
        INSERT INTO fare_alerts (
            created_at, origin_code, origin_city, dest_code, dest_city,
            airline, class, target_price, current_estimate, departure_date,
            status, notification_email
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', (
        now,
        data.get('origin_code', ''),
        data.get('origin_city', ''),
        data.get('dest_code', ''),
        data.get('dest_city', ''),
        data.get('airline', 'Any Airline'),
        data.get('class', 'Economy'),
        float(data.get('target_price', 0.0)),
        float(data.get('current_estimate', 0.0)),
        data.get('departure_date', ''),
        data.get('status', 'Monitoring Active (Awaiting GDS Feed)'),
        data.get('notification_email', '')
    ))
    conn.commit()
    alert_id = cursor.lastrowid
    conn.close()
    return alert_id

def get_fare_alerts():
    """Retrieves all fare alerts."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM fare_alerts ORDER BY id DESC')
    rows = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return rows

def delete_fare_alert(alert_id):
    """Deletes an alert by ID."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM fare_alerts WHERE id = ?', (alert_id,))
    conn.commit()
    deleted = cursor.rowcount > 0
    conn.close()
    return deleted

# --- Saved Routes Helpers ---
def save_route(data):
    """Saves a route to My Trips."""
    conn = get_connection()
    cursor = conn.cursor()
    now = datetime.datetime.now().isoformat()
    cursor.execute('''
        INSERT INTO saved_routes (
            created_at, origin_code, origin_city, dest_code, dest_city,
            default_airline, default_class, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ''', (
        now,
        data.get('origin_code', ''),
        data.get('origin_city', ''),
        data.get('dest_code', ''),
        data.get('dest_city', ''),
        data.get('default_airline', ''),
        data.get('default_class', 'Economy'),
        data.get('notes', '')
    ))
    conn.commit()
    route_id = cursor.lastrowid
    conn.close()
    return route_id

def get_saved_routes():
    """Retrieves saved routes."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM saved_routes ORDER BY id DESC')
    rows = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return rows

def delete_saved_route(route_id):
    """Deletes a saved route."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM saved_routes WHERE id = ?', (route_id,))
    conn.commit()
    deleted = cursor.rowcount > 0
    conn.close()
    return deleted

# --- Favorite Airports Helpers ---
def add_favorite_airport(data):
    """Bookmarks an airport."""
    conn = get_connection()
    cursor = conn.cursor()
    now = datetime.datetime.now().isoformat()
    cursor.execute('''
        INSERT OR REPLACE INTO favorite_airports (code, name, city, country, flag, added_at)
        VALUES (?, ?, ?, ?, ?, ?)
    ''', (
        data.get('code', '').upper(),
        data.get('name', ''),
        data.get('city', ''),
        data.get('country', ''),
        data.get('flag', '✈️'),
        now
    ))
    conn.commit()
    conn.close()
    return True

def get_favorite_airports():
    """Retrieves all favorite airports."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM favorite_airports ORDER BY added_at DESC')
    rows = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return rows

def remove_favorite_airport(code):
    """Removes a favorite airport."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM favorite_airports WHERE code = ?', (code.upper(),))
    conn.commit()
    deleted = cursor.rowcount > 0
    conn.close()
    return deleted

if __name__ == '__main__':
    init_db()
    print("Database initialization verified successfully.")
