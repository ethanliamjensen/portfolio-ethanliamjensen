
# Portfólio Ethan Liam Jensen Barreto — Analista de Sistemas • Desenvolvedor de Software

🌐 **Acesse o portfólio**: [https://ethanliamjensen.github.io/portfolio-ethanliamjensen/](https://ethanliamjensen.github.io/portfolio-ethanliamjensen/)

Portfólio moderno com React, TypeScript, Vite e Framer Motion. Perfil de **IT Support | Infrastructure | Software Development | AI Tools**: **Node.js / NestJS** (#1), **Java / Spring Boot** (#2) e **Python** (#3 — Process Automation e APIs) no back end, unidos a **TypeScript**, **JavaScript puro** (JS, HTML, CSS e Tailwind CSS), **React (PWA)**, **Vue.js**, **Next.js** e **React Native (Expo)**, além de **IT Support & Hardware**, **Hardware Diagnostics (RMA)**, **Systems Administration (Active Directory, Windows Server, Linux)** e **IT Infrastructure**.

## 🚀 Passo a Passo para Criar o Projeto

### 1. Criar o projeto com Vite

```bash
# Criar novo projeto React com TypeScript
npm create vite@latest portfolio-ethanliamjensen --template react-ts
cd portfolio-ethanliamjensen
```

### 2. Instalar dependências base

```bash
# Instalar dependências do React
npm install

# Instalar Tailwind CSS e shadcn/ui
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# Instalar shadcn/ui
npx shadcn-ui@latest init
```

### 3. Instalar bibliotecas 3D e animações

```bash
# Three.js e React Three Fiber (versões específicas para React 18)
npm install @react-three/fiber@^8.18.0 @react-three/drei@^9.122.0 three@^0.160.0

# Framer Motion para animações
npm install framer-motion@^11.11.1

# React Intersection Observer para scroll animations
npm install react-intersection-observer@^9.13.1

# Lucide React para ícones
npm install lucide-react

# React Router para navegação
npm install react-router-dom

# Sonner para notificações toast
npm install sonner
```

### 4. Instalar componentes shadcn/ui necessários

```bash
npx shadcn-ui@latest add button
npx shadcn-ui@latest add input
npx shadcn-ui@latest add textarea
npx shadcn-ui@latest add toast
npx shadcn-ui@latest add card
```

### 5. Configurar TypeScript para Three.js

Crie o arquivo `src/types/three.d.ts`:

```typescript
declare module 'three' {
  export * from 'three/src/Three';
}
```

### 6. Iniciar o projeto

```bash
npm run dev
```

## 🛠️ Tecnologias Utilizadas

- **React 18** - Biblioteca JavaScript para interfaces de usuário
- **TypeScript** - Superset do JavaScript com tipagem estática
- **Vite** - Build tool rápido para desenvolvimento
- **Tailwind CSS** - Framework CSS utilitário
- **shadcn/ui** - Componentes UI reutilizáveis
- **Three.js** - Biblioteca JavaScript para gráficos 3D
- **@react-three/fiber** - Renderer React para Three.js
- **@react-three/drei** - Helpers úteis para React Three Fiber
- **Framer Motion** - Biblioteca de animações para React
- **Lucide React** - Biblioteca de ícones
- **React Router DOM** - Roteamento para React
- **Sonner** - Notificações toast elegantes

## 🎨 Características do Design

- **Efeitos 3D**: Esfera animada no hero section usando Three.js
- **Animações suaves**: Transições e micro-interações com Framer Motion
- **Cards que viram**: Habilidades técnicas com efeito flip 3D
- **Timeline interativa**: Experiência profissional em linha do tempo
- **Design responsivo**: Adaptável a todos os dispositivos
- **Gradientes modernos**: Esquema de cores profissional
- **Glass morphism**: Efeitos de vidro fosco
- **Scroll animations**: Elementos aparecem durante o scroll
- **Hover effects**: Interações elegantes ao passar o mouse

## 📱 Seções do Portfólio

1. **Hero Section**: Apresentação com efeito 3D e links para redes sociais
2. **Habilidades**: Cards interativos com flip effect mostrando tecnologias
3. **Experiência**: Timeline profissional com animações
4. **Projetos**: Galeria de projetos com hover effects
5. **Contato**: Formulário funcional e informações de contato
6. **Navegação**: Menu responsivo com scroll suave

## 🎯 Customizações Disponíveis

### Cores e Gradientes
Edite `src/index.css` para personalizar:
- `--portfolio-primary`: Cor primária
- `--portfolio-secondary`: Cor secundária  
- `--portfolio-accent`: Cor de destaque

### Conteúdo
Atualize os dados em `src/pages/Index.tsx`:
- Informações pessoais
- Habilidades técnicas
- Experiências profissionais
- Projetos desenvolvidos
- Links de contato

### Animações 3D
Modifique `src/components/Scene3D.tsx` para:
- Alterar a geometria da esfera
- Modificar cores e materiais
- Ajustar velocidade das animações
- Adicionar novos objetos 3D

## 🚀 Deploy no GitHub Pages

1. **Commit e push** as alterações para o repositório
2. **Vá para** Actions → Deploy to GitHub Pages → Run workflow
3. **Acesse** o site em https://ethanliamjensen.github.io/portfolio-ethanliamjensen/

## 📞 Contato

**Ethan Liam Jensen Barreto**
- 📧 Email: ethan.liam.jensen.bs@gmail.com
- 📱 WhatsApp: +55 (47) 98830-2308
- 💼 LinkedIn: [linkedin.com/in/ethanliamjensen](https://www.linkedin.com/in/ethanliamjensen/)
- 🐙 GitHub: [github.com/ethanliamjensen](https://github.com/ethanliamjensen)
- 📍 Localização: Navegantes, SC - Brasil
- 🏢 Empresa: CoreLabs Dev Nexus

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

---

**Desenvolvido com ❤️ usando React, Three.js e muito café ☕**
