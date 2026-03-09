from flask import Flask, render_template, request, redirect
import json, os

app = Flask(__name__)

ORDERS_FILE = "orders.json"

PUPUSAS = {
    "revueltas": 1.45,
    "queso": 1.60,
    "queso_loroco": 1.60,
    "queso_ajo": 1.60,
    "queso_jalapeno": 1.60,
    "frijol_queso": 1.45,
    "frijol_queso_loroco": 1.65,
    "frijol": 1.20,
    "chicharron": 1.60,
    "chicharron_queso": 1.60
}

NAMES = [
"Christopher","Eduardo","El Paisa","Erick","Jorge","Julio",
"Luna","Maykol","Nacho","Oscar","Paola","Paulino",
"Ricardo","William","Yotch"
]


def load_orders():

    if not os.path.exists(ORDERS_FILE):
        return []

    try:
        with open(ORDERS_FILE) as f:
            return json.load(f)
    except:
        return []


def save_orders(orders):

    with open(ORDERS_FILE,"w") as f:
        json.dump(orders,f,indent=2)


@app.route("/")
def index():

    orders = load_orders()

    total_pupusas = sum(o["quantity"] for o in orders)
    total_cost = round(sum(o["total"] for o in orders),2)

    error = request.args.get("error")

    return render_template(
        "index.html",
        pupusas=PUPUSAS,
        names=NAMES,
        orders=orders,
        total_pupusas=total_pupusas,
        total_cost=total_cost,
        error=error
    )


@app.route("/submit", methods=["POST"])
def submit():

    name = request.form.get("name")

    # Prevent fake names (manual POST attacks)
    if name not in NAMES:
        return redirect("/?error=invalid")

    orders = load_orders()

    # Prevent duplicate user orders
    for o in orders:
        if o["name"] == name:
            return redirect("/?error=duplicate")

    items = {}
    total = 0
    quantity = 0

    for flavor, price in PUPUSAS.items():

        # Enforce slider max server-side
        qty = min(int(request.form.get(flavor,0)),5)

        if qty > 0:
            items[flavor] = qty
            quantity += qty
            total += qty * price

    # Prevent empty orders
    if quantity == 0:
        return redirect("/?error=empty")

    order = {
        "name": name,
        "items": items,
        "quantity": quantity,
        "total": round(total,2)
    }

    orders.append(order)

    save_orders(orders)

    return redirect("/")


@app.route("/reset", methods=["POST"])
def reset():

    save_orders([])

    return redirect("/")


if __name__ == "__main__":

    port = int(os.environ.get("PORT",8080))

    app.run(host="0.0.0.0",port=port)