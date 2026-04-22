from flask import Blueprint, jsonify
from models import db, Product, Sale, SaleItem, Client, Supplier, Category
from sqlalchemy import func
from datetime import datetime, timedelta

dashboard_bp = Blueprint('dashboard', __name__)


@dashboard_bp.route('/api/dashboard', methods=['GET'])
def get_dashboard():
    """Get dashboard statistics."""
    now = datetime.utcnow()
    month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)

    # Total sales this month
    monthly_sales = db.session.query(
        func.coalesce(func.sum(Sale.total_amount), 0)
    ).filter(
        Sale.sale_date >= month_start,
        Sale.status == 'completed'
    ).scalar()

    # Total sales count this month
    monthly_sales_count = Sale.query.filter(
        Sale.sale_date >= month_start,
        Sale.status == 'completed'
    ).count()

    # Total products
    total_products = Product.query.count()

    # Total clients
    total_clients = Client.query.count()

    # Total suppliers
    total_suppliers = Supplier.query.count()

    # Low stock products (< 5)
    low_stock = Product.query.filter(Product.stock_quantity < 5).count()

    # Low stock product list
    low_stock_products = Product.query.filter(
        Product.stock_quantity < 5
    ).order_by(Product.stock_quantity.asc()).limit(10).all()

    # Recent sales (last 10)
    recent_sales = Sale.query.order_by(
        Sale.sale_date.desc()
    ).limit(10).all()

    # Top selling products (by quantity sold this month)
    top_products = db.session.query(
        Product.name,
        func.sum(SaleItem.quantity).label('total_qty'),
        func.sum(SaleItem.total_price).label('total_revenue')
    ).join(
        SaleItem, Product.id == SaleItem.product_id
    ).join(
        Sale, SaleItem.sale_id == Sale.id
    ).filter(
        Sale.sale_date >= month_start,
        Sale.status == 'completed'
    ).group_by(Product.id).order_by(
        func.sum(SaleItem.quantity).desc()
    ).limit(5).all()

    # Sales by day (last 7 days)
    sales_by_day = []
    for i in range(6, -1, -1):
        day = now - timedelta(days=i)
        day_start = day.replace(hour=0, minute=0, second=0, microsecond=0)
        day_end = day_start + timedelta(days=1)

        day_total = db.session.query(
            func.coalesce(func.sum(Sale.total_amount), 0)
        ).filter(
            Sale.sale_date >= day_start,
            Sale.sale_date < day_end,
            Sale.status == 'completed'
        ).scalar()

        day_count = Sale.query.filter(
            Sale.sale_date >= day_start,
            Sale.sale_date < day_end,
            Sale.status == 'completed'
        ).count()

        sales_by_day.append({
            'date': day_start.strftime('%Y-%m-%d'),
            'day_name': day_start.strftime('%a'),
            'total': float(day_total),
            'count': day_count
        })

    # Sales by category
    sales_by_category = db.session.query(
        Category.name,
        Category.icon,
        func.coalesce(func.sum(SaleItem.total_price), 0).label('total')
    ).join(
        Product, Category.id == Product.category_id
    ).join(
        SaleItem, Product.id == SaleItem.product_id
    ).join(
        Sale, SaleItem.sale_id == Sale.id
    ).filter(
        Sale.status == 'completed'
    ).group_by(Category.id).all()

    # Pending sales
    pending_sales = Sale.query.filter(Sale.status == 'pending').count()

    return jsonify({
        'monthly_sales': float(monthly_sales),
        'monthly_sales_count': monthly_sales_count,
        'total_products': total_products,
        'total_clients': total_clients,
        'total_suppliers': total_suppliers,
        'low_stock_count': low_stock,
        'pending_sales': pending_sales,
        'low_stock_products': [
            {'id': p.id, 'name': p.name, 'stock': p.stock_quantity, 'category': p.category.name}
            for p in low_stock_products
        ],
        'recent_sales': [s.to_dict() for s in recent_sales],
        'top_products': [
            {'name': name, 'quantity': int(qty), 'revenue': float(rev)}
            for name, qty, rev in top_products
        ],
        'sales_by_day': sales_by_day,
        'sales_by_category': [
            {'name': name, 'icon': icon, 'total': float(total)}
            for name, icon, total in sales_by_category
        ]
    })
