const input = {
  destination: "Gramado",
  days: 1,
  startDate: "2023-10-01",
  endDate: "2023-10-02"
};

fetch('http://localhost:3000/api/itinerary', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(input)
})
.then(res => res.text())
.then(text => console.log(text))
.catch(err => console.error(err));
