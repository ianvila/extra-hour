#!/bin/bash

# 🚀 Script de Deployment Automatizado para CloudFront + API Gateway
# Uso: ./deploy.sh [bucket-name] [cloudfront-id]

set -e

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Variables
BUCKET_NAME=${1:-"horas-extra-app-$(date +%s)"}
CLOUDFRONT_ID=${2:-""}
ENV_FILE=".env"

echo -e "${GREEN}🚀 Iniciando deployment a CloudFront...${NC}"

# Verificar AWS CLI
if ! command -v aws &> /dev/null; then
    echo -e "${RED}❌ AWS CLI no está instalado${NC}"
    exit 1
fi

# Verificar que estemos logueados en AWS
if ! aws sts get-caller-identity &> /dev/null; then
    echo -e "${RED}❌ No estás logueado en AWS CLI${NC}"
    exit 1
fi

# Verificar archivo .env
if [ ! -f "$ENV_FILE" ]; then
    echo -e "${YELLOW}⚠️  Archivo .env no encontrado, copiando de ejemplo...${NC}"
    if [ -f "env.example" ]; then
        cp env.example .env
        echo -e "${YELLOW}⚠️  Por favor edita .env con tu API Gateway URL antes de continuar${NC}"
        exit 1
    else
        echo -e "${RED}❌ No se encontró env.example${NC}"
        exit 1
    fi
fi

# Verificar que .env tenga la URL de la API
if ! grep -q "VITE_API_BASE_URL" "$ENV_FILE"; then
    echo -e "${RED}❌ .env no contiene VITE_API_BASE_URL${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Configuración verificada${NC}"

# Paso 1: Build de producción
echo -e "${YELLOW}🏗️  Construyendo aplicación...${NC}"
npm run build:prod

if [ ! -d "dist" ]; then
    echo -e "${RED}❌ Build falló, carpeta dist no encontrada${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Build completado${NC}"

# Paso 2: Crear bucket S3 si no existe
echo -e "${YELLOW}🪣 Verificando bucket S3...${NC}"
if aws s3 ls "s3://$BUCKET_NAME" 2>&1 | grep -q 'NoSuchBucket'; then
    echo -e "${YELLOW}📦 Creando bucket S3: $BUCKET_NAME${NC}"
    aws s3 mb "s3://$BUCKET_NAME"
    
    # Configurar bucket para hosting estático
    aws s3 website "s3://$BUCKET_NAME" \
        --index-document index.html \
        --error-document index.html
    
    echo -e "${GREEN}✅ Bucket S3 creado y configurado${NC}"
else
    echo -e "${GREEN}✅ Bucket S3 ya existe${NC}"
fi

# Paso 3: Subir archivos a S3
echo -e "${YELLOW}📤 Subiendo archivos a S3...${NC}"
aws s3 sync dist/ "s3://$BUCKET_NAME" --delete

echo -e "${GREEN}✅ Archivos subidos a S3${NC}"

# Paso 4: Configurar CloudFront (si se proporcionó ID)
if [ -n "$CLOUDFRONT_ID" ]; then
    echo -e "${YELLOW}🌐 Invalidando cache de CloudFront...${NC}"
    aws cloudfront create-invalidation \
        --distribution-id "$CLOUDFRONT_ID" \
        --paths "/*"
    
    echo -e "${GREEN}✅ Cache de CloudFront invalidado${NC}"
    
    # Obtener URL de CloudFront
    CLOUDFRONT_URL=$(aws cloudfront get-distribution --id "$CLOUDFRONT_ID" --query 'Distribution.DomainName' --output text)
    echo -e "${GREEN}🌐 Tu aplicación está disponible en: https://$CLOUDFRONT_URL${NC}"
else
    echo -e "${YELLOW}⚠️  No se proporcionó ID de CloudFront, no se invalidó cache${NC}"
    echo -e "${YELLOW}📝 Para invalidar cache manualmente:${NC}"
    echo -e "${YELLOW}   aws cloudfront create-invalidation --distribution-id YOUR_ID --paths '/*'${NC}"
fi

# Paso 5: Mostrar URLs
echo -e "${GREEN}🎉 Deployment completado exitosamente!${NC}"
echo -e "${GREEN}📁 Bucket S3: $BUCKET_NAME${NC}"
echo -e "${GREEN}🌐 URL S3: http://$BUCKET_NAME.s3-website-$(aws configure get region).amazonaws.com${NC}"

if [ -n "$CLOUDFRONT_URL" ]; then
    echo -e "${GREEN}🚀 URL CloudFront: https://$CLOUDFRONT_URL${NC}"
fi

echo -e "${YELLOW}📝 Recuerda configurar CloudFront para usar este bucket S3 como origin${NC}"
