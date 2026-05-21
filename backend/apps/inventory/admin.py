from django.contrib import admin

from apps.inventory.models import InventoryItem, StockMovement, Supplier

admin.site.register(Supplier)
admin.site.register(InventoryItem)
admin.site.register(StockMovement)
