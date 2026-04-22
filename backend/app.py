import os
from flask import Flask
from flask_cors import CORS
from models import db
from database import init_db, seed_db

from routes.dashboard import dashboard_bp
from routes.products import products_bp
from routes.categories import categories_bp
from routes.suppliers import suppliers_bp
from routes.clients import clients_bp
from routes.sales import sales_bp


def create_app():
    app = Flask(__name__)

    # Config
    basedir = os.path.abspath(os.path.dirname(__file__))
    db_path = os.path.join(os.path.dirname(basedir), 'store.db')
    app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{db_path}'
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['JSON_AS_ASCII'] = False

    # CORS - allow frontend dev server
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    # Init DB
    db.init_app(app)

    # Register blueprints
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(products_bp)
    app.register_blueprint(categories_bp)
    app.register_blueprint(suppliers_bp)
    app.register_blueprint(clients_bp)
    app.register_blueprint(sales_bp)

    # Create tables and seed
    init_db(app)
    seed_db(app)

    return app


if __name__ == '__main__':
    app = create_app()
    print("🚀 Server pornit pe http://localhost:5000")
    app.run(debug=True, port=5000)
