from flask import Blueprint, request, jsonify
from models import db, Supplier

suppliers_bp = Blueprint('suppliers', __name__)


@suppliers_bp.route('/api/suppliers', methods=['GET'])
def get_suppliers():
    """Get all suppliers."""
    search = request.args.get('search', '')
    query = Supplier.query

    if search:
        query = query.filter(Supplier.name.ilike(f'%{search}%'))

    suppliers = query.order_by(Supplier.name).all()
    return jsonify([s.to_dict() for s in suppliers])


@suppliers_bp.route('/api/suppliers/<int:supplier_id>', methods=['GET'])
def get_supplier(supplier_id):
    """Get a single supplier."""
    supplier = Supplier.query.get_or_404(supplier_id)
    return jsonify(supplier.to_dict())


@suppliers_bp.route('/api/suppliers', methods=['POST'])
def create_supplier():
    """Create a new supplier."""
    data = request.get_json()

    supplier = Supplier(
        name=data['name'],
        contact_person=data.get('contact_person', ''),
        email=data.get('email', ''),
        phone=data.get('phone', ''),
        address=data.get('address', ''),
        city=data.get('city', '')
    )

    db.session.add(supplier)
    db.session.commit()

    return jsonify(supplier.to_dict()), 201


@suppliers_bp.route('/api/suppliers/<int:supplier_id>', methods=['PUT'])
def update_supplier(supplier_id):
    """Update a supplier."""
    supplier = Supplier.query.get_or_404(supplier_id)
    data = request.get_json()

    supplier.name = data.get('name', supplier.name)
    supplier.contact_person = data.get('contact_person', supplier.contact_person)
    supplier.email = data.get('email', supplier.email)
    supplier.phone = data.get('phone', supplier.phone)
    supplier.address = data.get('address', supplier.address)
    supplier.city = data.get('city', supplier.city)

    db.session.commit()

    return jsonify(supplier.to_dict())


@suppliers_bp.route('/api/suppliers/<int:supplier_id>', methods=['DELETE'])
def delete_supplier(supplier_id):
    """Delete a supplier."""
    supplier = Supplier.query.get_or_404(supplier_id)

    if len(supplier.products) > 0:
        return jsonify({'error': 'Nu se poate șterge un furnizor care are produse asociate'}), 400

    db.session.delete(supplier)
    db.session.commit()

    return jsonify({'message': 'Furnizor șters cu succes'}), 200
