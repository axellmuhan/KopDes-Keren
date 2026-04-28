import 'react-native-gesture-handler'; // ← WAJIB baris pertama
import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler'; // ← tambah ini
import { ThemeProvider } from './src/context/ThemeContext';
import { ShopProvider }  from './src/context/ShopContext';
import AppNavigator      from './src/navigation/AppNavigator';

export default function App() {
  return (
    // GestureHandlerRootView WAJIB membungkus segalanya
    // flex: 1 agar mengisi seluruh layar
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <ShopProvider>
          <AppNavigator />
        </ShopProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}