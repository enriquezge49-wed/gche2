/* Configuración de Firebase de GCHE2 (proyecto gche2-f0012).
   Estos datos son públicos en toda app web; lo que protege a los pacientes son las reglas de Firestore,
   que solo dejan a cada médico leer y escribir en usuarios/{su identificador}. */
window.GCHE2_FIREBASE = {
  apiKey: "AIzaSyBDrGlQ69bTlUzyO5GGPYON1ibT5MLilik",
  authDomain: "gche2-f0012.firebaseapp.com",
  projectId: "gche2-f0012",
  storageBucket: "gche2-f0012.firebasestorage.app",
  messagingSenderId: "503974280779",
  appId: "1:503974280779:web:a87fa4466a5c251fd7d7ce"
};
/* fuera de la app publicada (por ejemplo, una vista previa) no se conecta a la cuenta: los datos se quedan solo en esa página */
if (location.hostname !== 'enriquezge49-wed.github.io' && !/^gechien\.[a-z0-9-]+\.workers\.dev$/.test(location.hostname)) window.GCHE2_FIREBASE = null;
