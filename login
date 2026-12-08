$ curl -s -c cookies.txt -X POST localhost:5000/customer/login -H 'Content-Type: application/json' -d '{"username":"danyal","password":"pass123"}'

{"message":"User successfully logged in"}
