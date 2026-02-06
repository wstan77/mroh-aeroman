#!/bin/sh
# This script sets up the Nginx reverse proxy configuration for the HMS frontend.
# It replaces ${API_PROXY_PASS} with the environment variable value at container startup.

envsubst '${API_PROXY_PASS}' < /etc/nginx/conf.d/default.conf > /etc/nginx/conf.d/default.conf.tmp
mv /etc/nginx/conf.d/default.conf.tmp /etc/nginx/conf.d/default.conf
exec "$@"