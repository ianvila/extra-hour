# 🚀 Deployment a CloudFront + API Gateway

## 📋 Prerrequisitos

1. **AWS CLI configurado** con permisos para:
   - CloudFront
   - S3
   - API Gateway
   - IAM

2. **API Gateway funcionando** con endpoints:
   - `/api/analistas`
   - `/api/registros`
   - `/api/solicitudes`

## 🔧 Paso 1: Configurar Variables de Entorno

```bash
# Copiar archivo de ejemplo
cp env.example .env

# Editar .env con tu API Gateway real
VITE_API_BASE_URL=https://abc123.execute-api.us-east-1.amazonaws.com/prod
```

## 🏗️ Paso 2: Build de Producción

```bash
# Instalar dependencias
npm install

# Build para producción
npm run build:prod

# Verificar que se creó la carpeta dist/
ls -la dist/
```

## 🪣 Paso 3: Subir a S3

```bash
# Crear bucket S3 (si no existe)
aws s3 mb s3://tu-app-horas-extra

# Subir archivos build
aws s3 sync dist/ s3://tu-app-horas-extra --delete

# Configurar bucket para hosting estático
aws s3 website s3://tu-app-horas-extra --index-document index.html --error-document index.html
```

## 🌐 Paso 4: Configurar CloudFront

```bash
# Crear distribución CloudFront
aws cloudfront create-distribution \
  --distribution-config file://cloudfront-config.json
```

### Archivo `cloudfront-config.json`:
```json
{
  "CallerReference": "horas-extra-app",
  "Comment": "Horas Extra App",
  "DefaultRootObject": "index.html",
  "Origins": {
    "Quantity": 1,
    "Items": [
      {
        "Id": "S3-tu-app-horas-extra",
        "DomainName": "tu-app-horas-extra.s3.amazonaws.com",
        "S3OriginConfig": {
          "OriginAccessIdentity": ""
        }
      }
    ]
  },
  "DefaultCacheBehavior": {
    "TargetOriginId": "S3-tu-app-horas-extra",
    "ViewerProtocolPolicy": "redirect-to-https",
    "TrustedSigners": {
      "Enabled": false,
      "Quantity": 0
    },
    "ForwardedValues": {
      "QueryString": false,
      "Cookies": {
        "Forward": "none"
      }
    },
    "MinTTL": 0
  },
  "Enabled": true,
  "PriceClass": "PriceClass_100"
}
```

## 🔒 Paso 5: Configurar CORS en API Gateway

```bash
# Verificar que CORS esté configurado en tu API Gateway
# Debe permitir el dominio de CloudFront
```

## 🧪 Paso 6: Probar

1. **Abrir CloudFront URL** en el navegador
2. **Verificar que las llamadas a la API funcionen**
3. **Revisar la consola del navegador** para errores

## 📝 Comandos Útiles

```bash
# Ver distribución CloudFront
aws cloudfront list-distributions

# Invalidar cache (cuando hagas cambios)
aws cloudfront create-invalidation \
  --distribution-id E1234567890123 \
  --paths "/*"

# Ver logs de CloudFront
aws logs describe-log-groups --log-group-name-prefix CloudFront
```

## 🚨 Troubleshooting

### Error: CORS
- Verificar configuración CORS en API Gateway
- Asegurar que CloudFront esté en la lista blanca

### Error: API no responde
- Verificar que API Gateway esté desplegado
- Revisar logs de Lambda functions
- Verificar variables de entorno en .env

### Error: Página en blanco
- Verificar que S3 tenga los archivos correctos
- Revisar configuración de CloudFront
- Verificar que index.html esté en la raíz
