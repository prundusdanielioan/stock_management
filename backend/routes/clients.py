from flask import Blueprint, request, jsonify
from models import db, Client

clients_bp = Blueprint('clients', __name__)


@clients_bp.route('/api/clients', methods=['GET'])
def get_clients():
    """Get all clients."""
    search = request.args.get('search', '')
    client_type = request.args.get('type', '')
    query = Client.query

    if search:
        query = query.filter(Client.name.ilike(f'%{search}%'))

    if client_type:
        query = query.filter(Client.client_type == client_type)

    clients = query.order_by(Client.name).all()
    return jsonify([c.to_dict() for c in clients])


@clients_bp.route('/api/clients/<int:client_id>', methods=['GET'])
def get_client(client_id):
    """Get a single client."""
    client = Client.query.get_or_404(client_id)
    return jsonify(client.to_dict())


@clients_bp.route('/api/clients', methods=['POST'])
def create_client():
    """Create a new client."""
    data = request.get_json()

    client = Client(
        name=data['name'],
        email=data.get('email', ''),
        phone=data.get('phone', ''),
        address=data.get('address', ''),
        city=data.get('city', ''),
        client_type=data.get('client_type', 'persoana_fizica'),
        cui=data.get('cui', '')
    )

    db.session.add(client)
    db.session.commit()

    return jsonify(client.to_dict()), 201


@clients_bp.route('/api/clients/<int:client_id>', methods=['PUT'])
def update_client(client_id):
    """Update a client."""
    client = Client.query.get_or_404(client_id)
    data = request.get_json()

    client.name = data.get('name', client.name)
    client.email = data.get('email', client.email)
    client.phone = data.get('phone', client.phone)
    client.address = data.get('address', client.address)
    client.city = data.get('city', client.city)
    client.client_type = data.get('client_type', client.client_type)
    client.cui = data.get('cui', client.cui)

    db.session.commit()

    return jsonify(client.to_dict())


@clients_bp.route('/api/clients/<int:client_id>', methods=['DELETE'])
def delete_client(client_id):
    """Delete a client."""
    client = Client.query.get_or_404(client_id)

    if len(client.sales) > 0:
        return jsonify({'error': 'Nu se poate șterge un client care are vânzări asociate'}), 400

    db.session.delete(client)
    db.session.commit()

    return jsonify({'message': 'Client șters cu succes'}), 200
