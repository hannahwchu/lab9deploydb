import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import { Sequelize, DataTypes } from 'sequelize';

dotenv.config() 

const DB_SCHEMA = process.env.DB_SCHEMA || 'app';
const useSsl = process.env.PGSSLMODE === 'require';

const bearerToken = 'Bearer aaa.eyJzdWIiOiIxMjMifQ.bbb'
const token = bearerToken.slice(7);
const parts = token.split('.');
const header = parts[0];
const payload = parts[1];
const signature = parts[2];

if (token) {
  console.log('TOKEN HAS A VALUE');
} else {
  console.log('Token has no value');
}

console.log('Bearer Token:', bearerToken);
console.log('Token:', token);
console.log('Header:', header);
console.log('Payload:', payload);
console.log('Signature:', signature);

// Create the Express app
const app = express();

// Add middleware - Enable CORS
app.use(cors());  

// Enable JSON body parsing
app.use(express.json());

// instantiate Sequelize with connection parameters
const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, 
{
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 5432,
    dialect: 'postgres',
    dialectOptions: useSsl
        ? {
            ssl: {
            require: true,
            rejectUnauthorized: false,
            },
        }
        : undefined,
    define: {
        schema: DB_SCHEMA,
},});

const Puppies = sequelize.define('puppies', {
    id: { 
        type: DataTypes.INTEGER, 
        primaryKey: true, 
        autoIncrement: true, 
        allowNull: false
    },
    name: { 
        type: DataTypes.STRING(100), 
        allowNull: false 
    },
    breed: { 
        type: DataTypes.STRING(100), 
        allowNull: false 
    },
    age: { 
        type: DataTypes.INTEGER, 
        allowNull: false, 
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: true
  }
  }, { schema: DB_SCHEMA, tableName: 'puppies', timestamps: false });

// add get that responds with "hello world"
app.get('/', (req, res) => {
    res.send('Hello World!');
    });

// set server port
const PORT = process.env.PORT || 5001;

// async startServer function that will try to start up and authenticate server 
const startServer = async () => {
    try {
      await sequelize.authenticate();
      console.log('Database connected...');
  
      await Puppies.sync({ alter: true });
      console.log(`Puppies model synced in schema "${DB_SCHEMA}".`);
  
      app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
      });
    } catch (err) {
      console.error('Error: ', err);
      process.exit(1);  // Exit with failure code
    }
  };
// call startserver function
startServer();