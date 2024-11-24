**Download**
1. git clone https://github.gatech.edu/nalavala6/greenpath.git

**Pre-req**
1. If you don't have flask installed, run pip install flask
2. If you don't have cors, run pip install flask-cors
3. If you don't have geopy, run pip install geopy
4. Unzip Full_Flight_Data.csv.zip

**Start up**
1. Have two separate terminals open
2. Set working directory to file with greenpath 
2. Run python main.py in the first terminal
3. Macs: Run python3 -m http.server 8000 in the second terminal
   Windows: Run python -m http.server 8000 in the second terminal
4. Enter http://localhost:8000/ into browser

**Feature explanation**
Our application has 2 features to cover 2 different modes of transportation and use cases:
1. Car travel: compare emissions for multiple destinations <br>
  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;a. Enter make, model, and year under vehicle information <br>
    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; i. Please make sure these inputs are spelled correctly <br>
  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;b. Enter a origin city (ex: Atlanta) <br>
  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;c. Enter at least 1 destination city (ex: Boston, Houston, New York City, etc) <br>
    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;i. If adding 1 destination, click "Add Destination" <br>
       &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- Please add no more than 3 <br>
  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;d. Click "Show Routes" <br>
2. Air travel: find an ideal destination based on budget and emissions <br>
  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;a. Enter an origin airport code (ex: ATL)<br>
  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;b. Enter a budget (ex: 5000)<br>
  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;c. Adjust prefence scales as see fit <br>
    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;i. Scales are 0-10 with 0 = not important at all & 10 = most important<br>
  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;d. Hit "Search Flights". The results may take a few seconds to populate as we are parsing through a lot of data.<br>
  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;e. Hover over resulting pins in the map visualization to see expanded data about the destination. Size of pin indicates the preference score.<br>
