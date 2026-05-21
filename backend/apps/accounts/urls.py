from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from apps.accounts.views import AuthTokenViewSet, BlacklistedTokenViewSet, GroupViewSet, LoginView, LogoutView, MeView, OutstandingTokenViewSet, UserViewSet

router = DefaultRouter()
router.register("users", UserViewSet, basename="user")
router.register("groups", GroupViewSet, basename="group")
router.register("tokens", AuthTokenViewSet, basename="auth-token")
router.register("outstanding-tokens", OutstandingTokenViewSet, basename="outstanding-token")
router.register("blacklisted-tokens", BlacklistedTokenViewSet, basename="blacklisted-token")

urlpatterns = [
    path("login/", LoginView.as_view(), name="token_obtain_pair"),
    path("refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("logout/", LogoutView.as_view(), name="logout"),
    path("me/", MeView.as_view(), name="me"),
    path("", include(router.urls)),
]
