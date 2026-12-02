import firebase from "firebase/compat/app";
import "firebase/compat/auth";
import "firebase/compat/firestore";

const app = firebase.initializeApp({
  apiKey: "AIzaSyAtFgLppZWFtNO9Nk07IHRYfDlL9l37oX0",
  authDomain: "vone-materials-tool.firebaseapp.com",
  databaseURL: "https://vone-materials-tool-default-rtdb.firebaseio.com",
  projectId: "vone-materials-tool",
  storageBucket: "vone-materials-tool.firebasestorage.app",
  messagingSenderId: "90594232922",
  appId: "1:90594232922:web:319a13a6605d2b0895e663"
});

export const db = firebase.firestore();
export const auth = app.auth();
export const authGoogle = new firebase.auth.GoogleAuthProvider();

export default app;
