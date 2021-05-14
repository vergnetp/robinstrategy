import {Component} from 'react'
import './App.css';
import {getHistoSerie} from './Trading/series';
import {MyChart} from './Trading/MyChart';
import {test} from './Trading/test';
import {TradesBoard} from './Trading/TradesBoard';
import {Menu} from './Menu';
import {Container,Row,Card,CardColumns,CardDeck,Col,Jumbotron,Button} from 'react-bootstrap';
import {Summary} from './Trading/Summary';
import {Pie} from './Trading/Pie';


class App extends Component {
  state={serie:{serie:[],ohlc:[],volume:[]},statement:{roi:0,profit:0,irr:{rate:0},gains:0,losses:0,nbWins:0,nbLosses:0,maxGain:0,maxLoss:0,statements:[]}}
  async componentDidMount(){
    var serie=await getHistoSerie();
    var statement=await test({'y':{underlying:'EUR/GBP',values:serie.serie}});
    this.setState({serie:serie,statement:statement})
  }
  render(){
  return (
    <div className="App" style={{backgroundColor:'#f2f9fa',color:'white'}}>          
        <Menu />
        <Container className="py-5 px-1" >  

        <Jumbotron className=" py-4" style={{backgroundColor:'#d1d1e0'}}>
          <Row >
            <Col className="d-flex justify-content-center bg-secondary">
              <div className="p-2">
              <div>ROI</div>
              <div>{this.state.statement.roi.toFixed()} %</div>
              <div>In {this.state.statement.irr?this.state.statement.irr.days:0} days</div>
              </div>
            </Col>
            <Col className="d-flex justify-content-center bg-secondary">
            <div className="p-2">
              <div>Profit</div>
              <div>{this.state.statement.profit.toFixed()} {this.state.statement.currency}</div>
              <div>In {this.state.statement.irr?this.state.statement.irr.days:0} days</div>
              </div>
            </Col>
            <Col className="d-flex justify-content-center bg-secondary">
            <div className="p-2">
              <div>IRR</div>
              <div>{this.state.statement.irr?(this.state.statement.irr.rate*365/this.state.statement.irr.days).toFixed():'NaN'} %</div>
              <div>Annualized</div>
              </div>
            </Col>
          </Row> 
        </Jumbotron>

          <Card className="mt-4 p-3">
            <div  className="chart my-3">            
              <MyChart serie={this.state.serie}/>                
            </div>
          </Card>

          <Row className="mt-3 ">         
                <Col> 
                    <Summary title={'Gains'} data={this.state.statement.gains.toFixed()+' '+(this.state.statement.currency||'')} up={true} badge={(this.state.statement.gains/this.state.statement.initial_capital*100).toFixed()+'%'}/>
                </Col>  
                <Col>
                  <Summary title={'Losses'} data={this.state.statement.losses.toFixed()+' '+(this.state.statement.currency||'')} badge={(this.state.statement.losses/this.state.statement.initial_capital*100).toFixed()+'%'}/>
                </Col> 
                <Col>
                  <Summary title={'Max Gain'} data={this.state.statement.maxGain.toFixed()+' '+(this.state.statement.currency||'')}/>
                </Col>  
                <Col>
                  <Summary title={'Max Loss'} data={this.state.statement.maxLoss.toFixed()+' '+(this.state.statement.currency||'')}/>
                </Col>  
                <Col>
                  <Summary title={'# Wins'} data={this.state.statement.nbWins.toFixed()} up={true} badge={(this.state.statement.nbWins/(this.state.statement.nbTrades)*100).toFixed()+'%'}/>
                </Col>  
                <Col>
                  <Summary title={'# Losses'} data={this.state.statement.nbLosses.toFixed()} badge={(this.state.statement.nbLosses/(this.state.statement.nbTrades)*100).toFixed()+'%'}/>
                </Col> 
                <Col>                
                  <Pie/>                
                </Col>                
          </Row> 

          <Row>  
            <Col>      
            <Card className="mt-4 p-3">
              <div className="">     
                <TradesBoard statement={this.state.statement} key={this.state.statement.statements.length>0?1:0}/>       
              </div>
            </Card>
            </Col>
          </Row>
        </Container>
    </div>
  );
}}

export default App;
