# Contributing to RAGalyze

¡Gracias por tu interés en contribuir a RAGalyze! Esta guía te ayudará a configurar el proyecto y hacer contribuciones.

## Configuración del Entorno de Desarrollo

### Prerrequisitos
- Python 3.11 o superior
- Node.js 18 o superior
- Git

### Instalación

1. **Clona el repositorio:**
```bash
git clone https://github.com/leiderdario/RAGalyze.git
cd RAGalyze
```

2. **Configura el backend:**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate
pip install -r requirements.txt
```

3. **Configura las variables de entorno:**
```bash
cp .env.example .env
# Edita .env con tus API keys
```

4. **Configura el frontend:**
```bash
cd ../frontend
npm install
```

## Ejecutar el Proyecto

### Backend
```bash
cd backend
python test_server.py
```

### Frontend
```bash
cd frontend
npm run dev
```

## Guidelines de Contribución

### Reportar Bugs
- Usa el template de issue para bugs
- Incluye pasos para reproducir
- Especifica versiones de Python/Node.js

### Proponer Features
- Describe el caso de uso
- Explica la implementación propuesta
- Considera la compatibilidad

### Pull Requests
1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -m 'Add: nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

### Convenciones de Código

#### Backend (Python)
- Sigue PEP 8
- Usa type hints
- Documenta funciones con docstrings
- Escribe tests para nuevas funcionalidades

#### Frontend (React)
- Usa ESLint y Prettier
- Componentes funcionales con hooks
- Nombres descriptivos para variables
- CSS modules o Tailwind classes

### Testing
```bash
# Backend
cd backend
python -m pytest

# Frontend
cd frontend
npm test
```

## Estructura del Proyecto

```
RAGalyze/
├── backend/           # API con FastAPI
│   ├── app/          # Código principal
│   ├── tests/        # Tests del backend
│   └── requirements.txt
├── frontend/         # Interfaz con React
│   ├── src/         # Código fuente
│   ├── public/      # Archivos estáticos
│   └── package.json
└── docs/            # Documentación
```

## Contacto

Para preguntas sobre contribuciones, abre un issue o contacta a los maintainers.