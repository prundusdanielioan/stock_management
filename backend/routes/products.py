from flask import Blueprint, request, jsonify
from models import db, Product, Category

products_bp = Blueprint('products', __name__)


@products_bp.route('/api/products', methods=['GET'])
def get_products():
    """Get all products, optionally filtered by category."""
    category_id = request.args.get('category_id', type=int)
    search = request.args.get('search', '')

    query = Product.query

    if category_id:
        query = query.filter(Product.category_id == category_id)

    if search:
        query = query.filter(Product.name.ilike(f'%{search}%'))

    products = query.order_by(Product.category_id, Product.name).all()
    return jsonify([p.to_dict() for p in products])


@products_bp.route('/api/products/<int:product_id>', methods=['GET'])
def get_product(product_id):
    """Get a single product."""
    product = Product.query.get_or_404(product_id)
    return jsonify(product.to_dict())


@products_bp.route('/api/products', methods=['POST'])
def create_product():
    """Create a new product."""
    data = request.get_json()

    product = Product(
        name=data['name'],
        description=data.get('description', ''),
        category_id=data['category_id'],
        supplier_id=data.get('supplier_id'),
        sku=data.get('sku', ''),
        buy_price=data.get('buy_price', 0),
        sell_price=data.get('sell_price', 0),
        stock_quantity=data.get('stock_quantity', 0)
    )

    db.session.add(product)
    db.session.commit()

    return jsonify(product.to_dict()), 201


@products_bp.route('/api/products/<int:product_id>', methods=['PUT'])
def update_product(product_id):
    """Update a product."""
    product = Product.query.get_or_404(product_id)
    data = request.get_json()

    product.name = data.get('name', product.name)
    product.description = data.get('description', product.description)
    product.category_id = data.get('category_id', product.category_id)
    product.supplier_id = data.get('supplier_id', product.supplier_id)
    product.sku = data.get('sku', product.sku)
    product.buy_price = data.get('buy_price', product.buy_price)
    product.sell_price = data.get('sell_price', product.sell_price)
    product.stock_quantity = data.get('stock_quantity', product.stock_quantity)

    db.session.commit()

    return jsonify(product.to_dict())


@products_bp.route('/api/products/<int:product_id>', methods=['DELETE'])
def delete_product(product_id):
    """Delete a product."""
    product = Product.query.get_or_404(product_id)
    db.session.delete(product)
    db.session.commit()

    return jsonify({'message': 'Produs șters cu succes'}), 200
