from django.db import models

from apps.common.models import AuditFieldsModel


class Supplier(AuditFieldsModel):
    name = models.CharField(max_length=150, unique=True)
    contact_person = models.CharField(max_length=120, blank=True)
    phone_number = models.CharField(max_length=30, blank=True)
    email = models.EmailField(blank=True)
    address = models.TextField(blank=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class InventoryItem(AuditFieldsModel):
    class ItemType(models.TextChoices):
        EQUIPMENT = "equipment", "Equipment"
        CONSUMABLE = "consumable", "Consumable"

    sku = models.CharField(max_length=40, unique=True)
    name = models.CharField(max_length=150)
    item_type = models.CharField(max_length=20, choices=ItemType.choices)
    category = models.CharField(max_length=120)
    unit = models.CharField(max_length=30, default="unit")
    stock_on_hand = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    reorder_level = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    supplier = models.ForeignKey(Supplier, related_name="inventory_items", null=True, blank=True, on_delete=models.SET_NULL)
    location = models.CharField(max_length=120, blank=True)
    notes = models.TextField(blank=True)

    class Meta:
        ordering = ["name"]
        indexes = [models.Index(fields=["sku", "name", "item_type"])]

    def __str__(self):
        return f"{self.sku} - {self.name}"


class StockMovement(AuditFieldsModel):
    class MovementType(models.TextChoices):
        IN = "in", "Stock In"
        OUT = "out", "Stock Out"
        ADJUSTMENT = "adjustment", "Adjustment"

    item = models.ForeignKey(InventoryItem, related_name="movements", on_delete=models.CASCADE)
    movement_type = models.CharField(max_length=20, choices=MovementType.choices)
    quantity = models.DecimalField(max_digits=12, decimal_places=2)
    reference = models.CharField(max_length=80, blank=True)
    notes = models.TextField(blank=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.item.sku} {self.movement_type} {self.quantity}"

    def save(self, *args, **kwargs):
        is_new = self.pk is None
        super().save(*args, **kwargs)
        if is_new:
            if self.movement_type == self.MovementType.IN:
                self.item.stock_on_hand += self.quantity
            elif self.movement_type == self.MovementType.OUT:
                self.item.stock_on_hand -= self.quantity
            self.item.save(update_fields=["stock_on_hand", "updated_at"])
