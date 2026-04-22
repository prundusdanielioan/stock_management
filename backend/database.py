from models import db, Category, Supplier, Client, Product, Sale, SaleItem
from datetime import datetime, timedelta
import random


def init_db(app):
    """Initialize database and create tables."""
    with app.app_context():
        db.create_all()


def seed_db(app):
    """Seed database with demo data."""
    with app.app_context():
        # Check if already seeded
        if Category.query.first():
            return

        # --- Categories ---
        categories = [
            Category(name='Laptopuri', description='Laptopuri și notebook-uri', icon='💻'),
            Category(name='Desktop', description='Calculatoare desktop și workstation-uri', icon='🖥️'),
            Category(name='Componente', description='Componente hardware: procesoare, plăci video, RAM', icon='🔧'),
            Category(name='Periferice', description='Tastaturi, mouse-uri, căști, webcam-uri', icon='🖱️'),
            Category(name='Monitoare', description='Monitoare și display-uri', icon='📺'),
            Category(name='Networking', description='Routere, switch-uri, cabluri rețea', icon='🌐'),
            Category(name='Storage', description='SSD-uri, HDD-uri, NAS-uri', icon='💾'),
        ]
        db.session.add_all(categories)
        db.session.flush()

        # --- Suppliers ---
        suppliers = [
            Supplier(name='TechDistribution SRL', contact_person='Andrei Popescu',
                     email='andrei@techdist.ro', phone='0721123456',
                     address='Str. Industriei 45', city='București'),
            Supplier(name='PCGarage Wholesale', contact_person='Maria Ionescu',
                     email='maria@pcgarage.ro', phone='0732987654',
                     address='Bd. Unirii 120', city='Cluj-Napoca'),
            Supplier(name='Asbis Romania', contact_person='Ion Vasilescu',
                     email='ion@asbis.ro', phone='0745678901',
                     address='Str. Fabricii 12', city='Timișoara'),
            Supplier(name='Also International', contact_person='Elena Dumitrescu',
                     email='elena@also.ro', phone='0756234567',
                     address='Calea Victoriei 200', city='București'),
            Supplier(name='Innelec Distribution', contact_person='Mihai Radu',
                     email='mihai@innelec.ro', phone='0767890123',
                     address='Str. Progresului 78', city='Iași'),
        ]
        db.session.add_all(suppliers)
        db.session.flush()

        # --- Products ---
        products = [
            # Laptopuri
            Product(name='ASUS ROG Strix G16', description='Laptop gaming cu RTX 4060, i7-13650HX, 16GB RAM',
                    category_id=1, supplier_id=1, sku='LAP-ASUS-001',
                    buy_price=4200, sell_price=5299, stock_quantity=8),
            Product(name='Lenovo ThinkPad X1 Carbon', description='Laptop business ultraportabil, i7, 16GB, 512GB SSD',
                    category_id=1, supplier_id=2, sku='LAP-LEN-001',
                    buy_price=5100, sell_price=6499, stock_quantity=5),
            Product(name='HP Pavilion 15', description='Laptop multimedia, Ryzen 5, 8GB RAM, 256GB SSD',
                    category_id=1, supplier_id=1, sku='LAP-HP-001',
                    buy_price=1800, sell_price=2399, stock_quantity=15),
            Product(name='Dell Inspiron 14', description='Laptop compact, i5-1335U, 8GB, 512GB',
                    category_id=1, supplier_id=3, sku='LAP-DELL-001',
                    buy_price=2200, sell_price=2899, stock_quantity=10),
            Product(name='MacBook Air M2', description='Apple MacBook Air cu chip M2, 8GB, 256GB SSD',
                    category_id=1, supplier_id=4, sku='LAP-APPLE-001',
                    buy_price=4500, sell_price=5699, stock_quantity=3),

            # Desktop
            Product(name='PC Gaming RTX 4070', description='Desktop gaming custom: i7-14700K, RTX 4070, 32GB',
                    category_id=2, supplier_id=1, sku='DES-GAM-001',
                    buy_price=5500, sell_price=6999, stock_quantity=4),
            Product(name='PC Office Basic', description='Desktop office: i3-13100, 8GB, 256GB SSD',
                    category_id=2, supplier_id=2, sku='DES-OFF-001',
                    buy_price=1200, sell_price=1699, stock_quantity=20),
            Product(name='Mini PC Intel NUC', description='Mini PC compact, i5, 16GB, 512GB',
                    category_id=2, supplier_id=3, sku='DES-NUC-001',
                    buy_price=1800, sell_price=2299, stock_quantity=7),

            # Componente
            Product(name='AMD Ryzen 7 7800X3D', description='Procesor gaming AM5, 8 cores, 4.2GHz',
                    category_id=3, supplier_id=1, sku='CMP-AMD-001',
                    buy_price=1400, sell_price=1799, stock_quantity=12),
            Product(name='NVIDIA RTX 4060 Ti', description='Placă video 8GB GDDR6, ray tracing',
                    category_id=3, supplier_id=1, sku='CMP-NV-001',
                    buy_price=1600, sell_price=2099, stock_quantity=6),
            Product(name='Corsair Vengeance 32GB DDR5', description='Kit memorie DDR5 5600MHz, 2x16GB',
                    category_id=3, supplier_id=4, sku='CMP-COR-001',
                    buy_price=450, sell_price=599, stock_quantity=25),
            Product(name='ASUS ROG Strix B650-A', description='Placă de bază AM5, DDR5, PCIe 5.0',
                    category_id=3, supplier_id=1, sku='CMP-ASUS-001',
                    buy_price=750, sell_price=999, stock_quantity=10),

            # Periferice
            Product(name='Logitech MX Master 3S', description='Mouse wireless premium, ergonomic',
                    category_id=4, supplier_id=5, sku='PER-LOG-001',
                    buy_price=280, sell_price=399, stock_quantity=30),
            Product(name='Razer BlackWidow V4', description='Tastatură mecanică gaming, RGB',
                    category_id=4, supplier_id=5, sku='PER-RAZ-001',
                    buy_price=450, sell_price=599, stock_quantity=18),
            Product(name='HyperX Cloud III', description='Căști gaming, 7.1 surround, microfon detașabil',
                    category_id=4, supplier_id=5, sku='PER-HYP-001',
                    buy_price=250, sell_price=349, stock_quantity=22),
            Product(name='Logitech C920 HD Pro', description='Webcam Full HD 1080p, autofocus',
                    category_id=4, supplier_id=5, sku='PER-LOG-002',
                    buy_price=180, sell_price=259, stock_quantity=14),

            # Monitoare
            Product(name='LG UltraGear 27" 4K', description='Monitor gaming 27", 4K, 144Hz, IPS',
                    category_id=5, supplier_id=3, sku='MON-LG-001',
                    buy_price=1600, sell_price=2099, stock_quantity=8),
            Product(name='Dell UltraSharp U2723QE', description='Monitor profesional 27", 4K, USB-C, IPS Black',
                    category_id=5, supplier_id=3, sku='MON-DELL-001',
                    buy_price=2000, sell_price=2599, stock_quantity=5),
            Product(name='Samsung Odyssey G5 34"', description='Monitor curved ultrawide, WQHD, 165Hz, VA',
                    category_id=5, supplier_id=4, sku='MON-SAM-001',
                    buy_price=1300, sell_price=1749, stock_quantity=6),

            # Networking
            Product(name='ASUS RT-AX86U Pro', description='Router WiFi 6, dual-band, gaming',
                    category_id=6, supplier_id=1, sku='NET-ASUS-001',
                    buy_price=650, sell_price=899, stock_quantity=11),
            Product(name='TP-Link Deco X50 (3-pack)', description='Sistem mesh WiFi 6, acoperire 550mp',
                    category_id=6, supplier_id=4, sku='NET-TPL-001',
                    buy_price=550, sell_price=749, stock_quantity=9),

            # Storage
            Product(name='Samsung 990 Pro 2TB', description='SSD NVMe M.2, PCIe 4.0, 7450/6900 MB/s',
                    category_id=7, supplier_id=4, sku='STO-SAM-001',
                    buy_price=600, sell_price=799, stock_quantity=20),
            Product(name='WD Black SN850X 1TB', description='SSD NVMe M.2, PCIe 4.0, gaming',
                    category_id=7, supplier_id=3, sku='STO-WD-001',
                    buy_price=350, sell_price=479, stock_quantity=16),
            Product(name='Seagate IronWolf 4TB', description='HDD NAS 3.5", 5400RPM, CMR',
                    category_id=7, supplier_id=3, sku='STO-SEA-001',
                    buy_price=380, sell_price=499, stock_quantity=13),
        ]
        db.session.add_all(products)
        db.session.flush()

        # --- Clients ---
        clients = [
            Client(name='Alexandru Marin', email='alex.marin@gmail.com', phone='0721456789',
                   address='Str. Primăverii 25', city='București', client_type='persoana_fizica'),
            Client(name='SC Digital Solutions SRL', email='office@digitalsol.ro', phone='0312345678',
                   address='Bd. Decebal 100', city='București', client_type='firma', cui='RO12345678'),
            Client(name='Cristina Tudor', email='cristina.t@yahoo.com', phone='0745123456',
                   address='Str. Eroilor 12', city='Cluj-Napoca', client_type='persoana_fizica'),
            Client(name='SC WebTech SRL', email='contact@webtech.ro', phone='0264123456',
                   address='Str. Memorandumului 5', city='Cluj-Napoca', client_type='firma', cui='RO87654321'),
            Client(name='Dragoș Popa', email='dragos.popa@outlook.com', phone='0756789012',
                   address='Str. Mihai Viteazu 33', city='Timișoara', client_type='persoana_fizica'),
            Client(name='Ana Georgescu', email='ana.g@gmail.com', phone='0733111222',
                   address='Str. Libertății 67', city='Iași', client_type='persoana_fizica'),
            Client(name='SC InfoTech Group SRL', email='office@infotech.ro', phone='0232445566',
                   address='Bd. Independenței 45', city='Iași', client_type='firma', cui='RO11223344'),
        ]
        db.session.add_all(clients)
        db.session.flush()

        # --- Sales (last 30 days) ---
        product_list = Product.query.all()
        client_list = Client.query.all()
        statuses = ['completed', 'completed', 'completed', 'completed', 'pending']
        payments = ['cash', 'card', 'card', 'transfer']

        for i in range(25):
            days_ago = random.randint(0, 30)
            sale_date = datetime.utcnow() - timedelta(days=days_ago, hours=random.randint(0, 12))
            client = random.choice(client_list)
            status = random.choice(statuses)
            payment = random.choice(payments)

            sale = Sale(
                client_id=client.id,
                status=status,
                payment_method=payment,
                sale_date=sale_date
            )
            db.session.add(sale)
            db.session.flush()

            # Add 1-4 items per sale
            num_items = random.randint(1, 4)
            chosen_products = random.sample(product_list, min(num_items, len(product_list)))
            total = 0

            for prod in chosen_products:
                qty = random.randint(1, 3)
                item = SaleItem(
                    sale_id=sale.id,
                    product_id=prod.id,
                    quantity=qty,
                    unit_price=prod.sell_price,
                    total_price=round(prod.sell_price * qty, 2)
                )
                total += item.total_price
                db.session.add(item)

                # Decrease stock
                if prod.stock_quantity >= qty:
                    prod.stock_quantity -= qty

            sale.total_amount = round(total, 2)

        db.session.commit()
        print("✅ Baza de date a fost populată cu date demo!")
