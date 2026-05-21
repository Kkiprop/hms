from django.contrib import admin

from apps.billing.models import InsuranceClaim, Invoice, InvoiceItem, Payment, ServiceCatalog

admin.site.register(ServiceCatalog)
admin.site.register(Invoice)
admin.site.register(InvoiceItem)
admin.site.register(Payment)
admin.site.register(InsuranceClaim)
