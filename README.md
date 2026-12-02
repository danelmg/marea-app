# marea-app

Esta es la parte visual de MAREA hecha en Angular, aquí el mesero toma las órdenes, el cajero las cobra y hace el corte, y el admin maneja la carta, los usuarios, ve los reportes, etc.

Fue elaborado por Danna Castillo y Dulce Martínez como proyecto final de programación web.

Se conecta a nuestra API [MareaApi](https://github.com/danelmg/MareaApi).

La app publicada está en https://marea-app-ug.netlify.app

## Qué usamos
- Angular 22
- SCSS para los estilos
- Bootstrap Icons para los íconos

## Cómo correrlo
1. Tener la API corriendo.
2. Abrir la carpeta en VS Code y poner `npm install`.
3. Poner `ng serve`.
4. Abrir `http://localhost:4200` en el navegador.

## Pantallas
- Login: dependiendo de tu rol te manda a tu página.
- Nueva orden: se elige mesa o para llevar y se agregan los productos. Cada producto puede llevar una nota (rojo, res, etc).
- Órdenes activas: aquí se editan, se eliminan o se cobran las órdenes.
- Caja y corte: abrir la caja, registrar retiros y hacer el corte. Solo la ven el cajero y el admin.
- Administración: agregar, editar y eliminar productos y usuarios.
- Reportes: ventas, gastos y ganancia por día, semana, mes y año.

## Notas
- La carta sale por secciones (Tierra, Mar, Bebidas, etc.) para que no saliera una lista enorme con todo.
