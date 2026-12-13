import { createPinia } from 'pinia';
import { encryptStoragePlugin } from './persist';

const pinia = createPinia();
pinia.use(encryptStoragePlugin);
export default pinia;
