require("dotenv").config();
const app = require("./src/app");
const connectToDatabase = require("./src/config/database");

const PORT = process.env.PORT || 5000;

// Connect to Database
connectToDatabase();

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
