# Configuración del Pipeline de Azure DevOps

## 📋 Resumen de Configuración

Este documento describe la configuración del pipeline de Azure DevOps para el proyecto MROH-HMS-Frontend, utilizando el template compartido `node-pnpm.yaml` de Applaudo-Internal.

## 🔧 Configuración del Proyecto

### Información Básica
- **Nombre del Proyecto**: MROH-Frontend
- **Versión de Node.js**: 22.11.x
- **Package Manager**: pnpm v9.11.0
- **SonarQube**: Self-hosted (conexión: `sonarqube`)

### Stages Habilitados

| Stage | Estado | Descripción |
|-------|--------|-------------|
| **Linting** | ✅ Habilitado | ESLint con output SARIF |
| **Unit Testing** | ✅ Habilitado | Tests con Jest/Vitest, coverage mínimo 15% |
| **SAST** | ✅ Habilitado | 4 herramientas de seguridad (solo en PRs) |
| **Code Quality** | ✅ Habilitado | Análisis con SonarQube self-hosted |
| **Build** | ❌ Deshabilitado | No se requiere build |
| **Deploy** | ✅ Habilitado | Basado en branches configurados |

### Comportamiento de Errores

| Tipo | Configuración | Comportamiento |
|------|--------------|----------------|
| **Errores de Tests** | `continueOnTestError: true` | Pipeline continúa aunque fallen tests |
| **Errores de Seguridad** | `continueOnSecurityError: true` | Pipeline continúa aunque fallen scans SAST |
| **Cobertura de Código** | `coverageTarget: 15` | Umbral mínimo de cobertura 15% |
| **CVSS Score** | `failOnCVSS: 7` | Fallar si vulnerabilidad tiene CVSS >= 7 |

## 🔒 Herramientas SAST (Seguridad)

Todas las herramientas SAST están habilitadas y se ejecutan **solo en Pull Requests**:

### 1. OWASP Dependency Check
- ✅ Análisis de vulnerabilidades en dependencias
- 📊 Reportes en HTML, JUnit y SARIF
- 🔑 Requiere API Key de NVD (variable group: `NVD`)
- ⚙️ Archivo de supresiones: `dependency-check-suppressions.xml` (opcional)

### 2. Snyk
- ✅ Detección de vulnerabilidades en dependencias
- ✅ Análisis de licencias
- 🔑 Requiere service connection: `synk`

### 3. Trivy
- ✅ Scanner multi-propósito
- 📦 Analiza: vulnerabilidades, secrets, misconfigurations, licencias
- 📄 Reportes en SARIF y JSON

### 4. WhiteSource Bolt
- ✅ Gestión de licencias
- ✅ Detección de vulnerabilidades
- 🔄 Configuración automática en primer uso

## 🌍 Ambientes y Despliegue

### Configuración de Ambientes

| Ambiente | Branch | Despliegue |
|----------|--------|------------|
| **Development** | `dev/Applaudo` | Automático |
| **Staging** | `staging/Applaudo` | Automático |
| **Production** | `uat/Applaudo` | Automático |

### Flujo de Trabajo por Branch

#### Branch `dev/Applaudo`
```
Trigger → Linting → Unit Tests → Code Quality (SonarQube) → Deploy Development
```

#### Branch `staging/Applaudo`
```
Trigger → Linting → Unit Tests → Code Quality (SonarQube) → Deploy Staging
```

#### Branch `uat/Applaudo`
```
Trigger → Linting → Unit Tests → Code Quality (SonarQube) → Deploy Production
```

#### Pull Requests
```
Trigger → Linting → Unit Tests → SAST (4 herramientas) → Code Quality (SonarQube)
```
*Nota: No se ejecuta Deploy en PRs*

#### Otros Branches
```
Trigger → Linting → Unit Tests → Code Quality (SonarQube)
```
*Nota: No se ejecuta SAST ni Deploy*

## 📊 Integración con SonarQube

### Configuración
- **Tipo**: Self-hosted (On-Premise)
- **Service Connection**: `sonarqube`
- **Project Key**: `mroholdings.mroh-hms-revenue-forecast-system-fe`
- **Project Name**: MRO Holdings - HMS Revenue Forecast System - UI

### Reportes Analizados
- **Cobertura**: `coverage/lcov.info`
- **Tests**: `TEST-sonar.xml` (Generic Test Execution format)
- **Linting**: `eslint.json`
- **TypeScript**: Usa `tsconfig.sonar.json` para compatibilidad

### Exclusiones
```properties
# Archivos excluidos del análisis
sonar.exclusions=**/node_modules/**,**/dist/**,**/build/**,**/coverage/**,
                 **/*.spec.ts,**/*.spec.tsx,**/*.test.ts,**/*.test.tsx,
                 **/*test.ts,**/*test.tsx,**/*-test.ts,**/*-test.tsx

# Archivos excluidos de cobertura
sonar.coverage.exclusions=**/*test.ts,**/*.test.ts,**/*test.tsx,**/*.test.tsx,
                          **/*-test.ts,**/*-test.tsx,**/tests/**,**/test.tsx,
                          **/mocks/**,**/*.d.ts,**/index.ts,**/index.tsx
```

## 🛠️ Scripts NPM Requeridos

El pipeline espera que existan los siguientes scripts en `package.json`:

```json
{
  "scripts": {
    "lint:sarif": "tsx ./scripts/lint.ts --sarif",
    "test:ci": "vitest run --coverage --coverage.reportOnFailure=true --reporter=verbose --reporter=junit --reporter=vitest-sonar-reporter --outputFile.junit=./TEST-junit.xml --outputFile.vitest-sonar-reporter=./TEST-sonar.xml"
  }
}
```

### Salidas Esperadas

1. **Linting**
   - Archivo: `eslint-results.sarif`
   - Formato: SARIF (para integración con Azure DevOps)

2. **Unit Testing**
   - Archivo JUnit: `TEST-junit.xml` (para Azure DevOps Test Results)
   - Archivo SonarQube: `TEST-sonar.xml` (para SonarQube)
   - Cobertura: `coverage/lcov.info`

## 📋 Requisitos Previos en Azure DevOps

### 1. Service Connections

Crear las siguientes service connections:

```yaml
# SonarQube (Self-hosted)
Name: sonarqube
Type: SonarQube
URL: <url-sonarqube-server>
Token: <sonarqube-token>

# Snyk
Name: synk
Type: Snyk
API Token: <snyk-api-token>

# GitHub (para templates)
Name: Applaudo-Internal
Type: GitHub
```

### 2. Variable Groups

Crear el siguiente variable group:

```yaml
Name: NVD
Variables:
  - API_KEY: <your-nvd-api-key>
```

Para obtener API Key de NVD: https://nvd.nist.gov/developers/request-an-api-key

### 3. Extensions de Azure DevOps

Asegurarse de tener instaladas las siguientes extensiones:

- ✅ **OWASP Dependency Check** - [Marketplace](https://marketplace.visualstudio.com/items?itemName=dependency-check.dependencycheck)
- ✅ **Snyk Security Scan** - [Marketplace](https://marketplace.visualstudio.com/items?itemName=Snyk.snyk-security-scan)
- ✅ **Trivy** - [Marketplace](https://marketplace.visualstudio.com/items?itemName=AquaSecurityOfficial.trivy-official)
- ✅ **WhiteSource Bolt** - [Marketplace](https://marketplace.visualstudio.com/items?itemName=whitesource.whitesource)
- ✅ **SonarQube** - [Marketplace](https://marketplace.visualstudio.com/items?itemName=SonarSource.sonarqube)

### 4. Ambientes en Azure DevOps

Crear los siguientes ambientes en Azure DevOps:

1. **Development**
   - Approvals: No requeridos
   - Despliegue automático

2. **Staging**
   - Approvals: 1 aprobador requerido (opcional)
   - Checks pre-deployment (opcional)

3. **Production**
   - Approvals: 2+ aprobadores requeridos (recomendado)
   - Checks pre-deployment obligatorios

## 🔍 Solución de Problemas

### Problema: SonarQube no detecta cobertura

**Síntomas**:
- Dashboard de SonarQube muestra "—" en Coverage
- Log del scanner no menciona el archivo de cobertura

**Soluciones**:

1. **Verificar que exista el archivo de cobertura**:
   ```bash
   ls -lh coverage/lcov.info
   ```

2. **Verificar contenido del archivo**:
   ```bash
   head coverage/lcov.info
   ```
   Debe contener líneas como:
   ```
   TN:
   SF:src/components/alert/alert-data.ts
   FNF:0
   FNH:0
   DA:1,1
   ```

3. **Verificar que el comando de tests genere cobertura**:
   ```bash
   pnpm test:ci
   ```

4. **Revisar sonar-project.properties**:
   ```properties
   sonar.javascript.lcov.reportPaths=coverage/lcov.info
   ```

5. **Verificar exclusiones**:
   Asegurarse de que `coverage/` esté en `sonar.exclusions`

### Problema: Tests fallan por umbral de cobertura

**Síntomas**:
- Pipeline falla en stage "Unit Testing"
- Error: "Coverage threshold not met"

**Soluciones**:

1. **Ajustar umbral en pipeline**:
   ```yaml
   coverageTarget: 15  # Reducir si es necesario
   ```

2. **Ajustar umbral en vitest.config.ts**:
   ```typescript
   coverage: {
     branches: 15,
     functions: 15,
     lines: 15,
     statements: 15
   }
   ```

3. **Usar continueOnTestError**:
   ```yaml
   continueOnTestError: true  # Ya configurado
   ```

### Problema: SAST falla por vulnerabilidades

**Síntomas**:
- Pipeline falla en stage "SAST"
- Dependencias con CVSS score >= 7

**Soluciones**:

1. **Revisar reporte de vulnerabilidades** en Azure DevOps

2. **Actualizar dependencias**:
   ```bash
   pnpm update
   ```

3. **Suprimir falsos positivos** en `dependency-check-suppressions.xml`:
   ```xml
   <suppress>
     <cve>CVE-2021-12345</cve>
   </suppress>
   ```

4. **Usar continueOnSecurityError** (ya configurado):
   ```yaml
   continueOnSecurityError: true
   ```

### Problema: Node.js version no disponible

**Síntomas**:
- Error: "Node.js version 'X.Y.Z' is not available"

**Solución**:
Usar solo versiones disponibles en Microsoft-hosted agents ubuntu-24.04:
- ✅ `18.x` (18.20.4 LTS)
- ✅ `20.x` (20.17.0 LTS) - Recomendado
- ✅ `22.x` (22.8.0 Current)

Actualizar en `azure-pipelines-applaudo.yml`:
```yaml
version: '20.x'  # Cambiar a una versión soportada
```

## 📚 Referencias

- [Template de Node.js - Documentación completa](https://github.com/Applaudo-Internal/azure-shared-pipelines/blob/feature/nodejs-pnpm/docs/NODEJS-PIPELINE-GUIDE.md)
- [Microsoft-hosted Agents](https://learn.microsoft.com/en-us/azure/devops/pipelines/agents/hosted?view=azure-devops)
- [SonarQube Documentation](https://docs.sonarqube.org/)
- [OWASP Dependency Check](https://owasp.org/www-project-dependency-check/)
- [Snyk Documentation](https://docs.snyk.io/)
- [Trivy Documentation](https://aquasecurity.github.io/trivy/)

## 📝 Notas Adicionales

### Optimizaciones de Performance

1. **Cache de pnpm**: El template gestiona automáticamente el cache de pnpm
2. **Jobs en paralelo**: Linting y Unit Testing se ejecutan en paralelo
3. **Ejecución condicional**: SAST solo en PRs, Deploy solo en branches específicos

### Seguridad

1. **Secretos**: Usar variable groups para API keys y tokens
2. **Service connections**: No exponer credenciales en el código
3. **Approvals**: Configurar approvals para ambientes productivos

### Mantenimiento

1. **Actualizar template**: 
   ```yaml
   ref: feature/nodejs-pnpm  # Actualizar cuando haya nuevas versiones
   ```

2. **Revisar periódicamente**:
   - Versiones de Node.js
   - Versiones de package managers
   - Umbrales de cobertura y seguridad

---

**Última actualización**: Octubre 2025
**Versión del Template**: feature/nodejs-pnpm
**Mantenedor**: Equipo de DevOps - Applaudo Internal
