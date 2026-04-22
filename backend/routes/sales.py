from flask import Blueprint, request, jsonify
from models import db, Sale, SaleItem, Product
from datetime import datetime

sales_bp = Blueprint('sales', __name__)


@sales_bp.route('/api/sales', methods=['GET'])
def get_sales():
    """Get all sales."""
    status = request.args.get('status', '')
    query = Sale.query

    if status:
        query = query.filter(Sale.status == status)

    sales = query.order_by(Sale.sale_date.desc()).all()
    return jsonify([s.to_dict() for s in sales])


@sales_bp.route('/api/sales/<int:sale_id>', methods=['GET'])
def get_sale(sale_id):
    """Get a single sale with items."""
    sale = Sale.query.get_or_404(sale_id)
    return jsonify(sale.to_dict())


@sales_bp.route('/api/sales', methods=['POST'])
def create_sale():
    """Create a new sale."""
    data = request.get_json()

    sale = Sale(
        client_id=data.get('client_id'),
        status=data.get('status', 'completed'),
        payment_method=data.get('payment_method', 'cash'),
        notes=data.get('notes', ''),
        sale_date=datetime.utcnow()
    )

    db.session.add(sale)
    db.session.flush()

    total = 0
    for item_data in data.get('items', []):
        product = Product.query.get(item_data['product_id'])
        if not product:
            db.session.rollback()
            return jsonify({'error': f'Produsul cu ID {item_data["product_id"]} nu există'}), 400

        qty = item_data.get('quantity', 1)

        # Check stock
        if product.stock_quantity < qty:
            db.session.rollback()
            return jsonify({
                'error': f'Stoc insuficient pentru "{product.name}". Disponibil: {product.stock_quantity}'
            }), 400

        unit_price = item_data.get('unit_price', product.sell_price)
        item_total = round(unit_price * qty, 2)

        item = SaleItem(
            sale_id=sale.id,
            product_id=product.id,
            quantity=qty,
            unit_price=unit_price,
            total_price=item_total
        )
        db.session.add(item)
        total += item_total

        # Decrease stock
        product.stock_quantity -= qty

    sale.total_amount = round(total, 2)
    db.session.commit()

    return jsonify(sale.to_dict()), 201


@sales_bp.route('/api/sales/<int:sale_id>/status', methods=['PUT'])
def update_sale_status(sale_id):
    """Update sale status."""
    sale = Sale.query.get_or_404(sale_id)
    data = request.get_json()

    old_status = sale.status
    new_status = data.get('status', sale.status)

    # If cancelling, restore stock
    if new_status == 'cancelled' and old_status != 'cancelled':
        for item in sale.items:
            product = Product.query.get(item.product_id)
            if product:
                product.stock_quantity += item.quantity

    # If un-cancelling, deduct stock again
    if old_status == 'cancelled' and new_status != 'cancelled':
        for item in sale.items:
            product = Product.query.get(item.product_id)
            if product:
                product.stock_quantity -= item.quantity

    sale.status = new_status
    db.session.commit()

    return jsonify(sale.to_dict())


@sales_bp.route('/api/sales/<int:sale_id>', methods=['DELETE'])
def delete_sale(sale_id):
    """Delete a sale and restore stock."""
    sale = Sale.query.get_or_404(sale_id)

    # Restore stock for non-cancelled sales
    if sale.status != 'cancelled':
        for item in sale.items:
            product = Product.query.get(item.product_id)
            if product:
                product.stock_quantity += item.quantity

    db.session.delete(sale)
    db.session.commit()

    return jsonify({'message': 'Vânzare ștearsă cu succes'}), 200
