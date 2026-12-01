import { Routes } from '@angular/router';
import { Login } from './login/components/login/login';
import { InicioPersonal } from './inicio/components/inicio-personal/inicio-personal';

export const routes: Routes = [
    {
        path: '', //hace que el login sea lo primero que sale al abrir la app
        component: Login,
    },
    {
        path: 'personal',
        component: InicioPersonal,
    },
];
