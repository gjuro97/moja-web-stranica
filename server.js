const express = require('express');
const path = require('path');
const app = express();

// Koristi port koji dodijeli hosting servis ili 3000 za lokalni rad
const PORT = process.env.PORT || 3000;

// Poslužuje sve datoteke iz mape 'public'
app.use(express.static(path.join(__dirname, 'public')));

app.listen(PORT, () => {
    console.log(`Poslužitelj je pokrenut na http://localhost:${PORT}`);
});