from flask import Blueprint, request, jsonify
from models import db, Category

categories_bp = Blueprint('categories', __name__)


@categories_bp.route('/api/categories', methods=['GET'])
def get_categories():
    """Get all categories."""
    categories = Category.query.order_by(Category.name).all()
    return jsonify([c.to_dict() for c in categories])


@categories_bp.route('/api/categories/<int:category_id>', methods=['GET'])
def get_category(category_id):
    """Get a single category."""
    category = Category.query.get_or_404(category_id)
    return jsonify(category.to_dict())


@categories_bp.route('/api/categories', methods=['POST'])
def create_category():
    """Create a new category."""
    data = request.get_json()

    category = Category(
        name=data['name'],
        description=data.get('description', ''),
        icon=data.get('icon', '📦')
    )

    db.session.add(category)
    db.session.commit()

    return jsonify(category.to_dict()), 201


@categories_bp.route('/api/categories/<int:category_id>', methods=['PUT'])
def update_category(category_id):
    """Update a category."""
    category = Category.query.get_or_404(category_id)
    data = request.get_json()

    category.name = data.get('name', category.name)
    category.description = data.get('description', category.description)
    category.icon = data.get('icon', category.icon)

    db.session.commit()

    return jsonify(category.to_dict())


@categories_bp.route('/api/categories/<int:category_id>', methods=['DELETE'])
def delete_category(category_id):
    """Delete a category."""
    category = Category.query.get_or_404(category_id)

    if len(category.products) > 0:
        return jsonify({'error': 'Nu se poate șterge o categorie care conține produse'}), 400

    db.session.delete(category)
    db.session.commit()

    return jsonify({'message': 'Categorie ștearsă cu succes'}), 200
