FROM node:16

# Working dir
WORKDIR /usr/src/app

# Copy files from Build
COPY package*.json ./


# Install Files
RUN npm install 

# Copy SRC
COPY . .

# Build
RUN npm run build

# Open Port
EXPOSE 8080

# Docker Command to Start Service
CMD [ "npm", "run", "start:prod" ]