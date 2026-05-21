from django.contrib import admin

from apps.ehr.models import Allergy, ClinicalNote, ClinicalNoteVersion, Diagnosis, DiagnosisCode, EHRDocument, EHRAuditLog, MedicalHistory, Prescription

admin.site.register(DiagnosisCode)
admin.site.register(MedicalHistory)
admin.site.register(Allergy)
admin.site.register(Diagnosis)
admin.site.register(ClinicalNote)
admin.site.register(ClinicalNoteVersion)
admin.site.register(Prescription)
admin.site.register(EHRDocument)
admin.site.register(EHRAuditLog)
