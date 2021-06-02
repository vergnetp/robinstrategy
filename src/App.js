import {Component} from 'react'
import './App.css';
import {getQuotes,runScript} from './Market';
import {MyChart} from './Trading/MyChart';
import {strategies} from './Trading/Strategy/index';
import {TradesBoard} from './Trading/TradesBoard';
import {StrategyBoard} from './Trading/StrategyBoard'
import {Menu} from './Menu';
import {Container,Row,Card,CardColumns,CardDeck,Col,Jumbotron,Button, Form} from 'react-bootstrap';
import {Summary} from './Trading/Summary';
import {Pie} from './Trading/Pie';
import {Poc} from './Poc/Kitchen';
import {Stocks} from './Trading/Stocks';
import * as utils from './Utils'

const defaultState=()=>{return{
  serie:{serie:[],ohlc:[],volume:[]},statement:{BH:{profit:0,roi:0},roi:0,profit:0,irr:{rate:0},gains:0,losses:0,nbWins:0,nbLosses:0,maxGain:0,maxLoss:0,statements:[]}
}}

class App extends Component {
  constructor(props){
    super(props)
  this.state={strategy_name:'3 ups',strategy:{},symbol:'ABNB',frequency:'Daily',showPoc:false,showBacktest:false,...defaultState()}
}
  async componentDidMount(){    
    await this.updateSeries()
    runScript()
  }

  changeFrequency(frequency){
    if(!frequency)return
    this.setState({frequency:frequency},this.updateSeries)    
  }

  changeSymbol(symbol){   
    if (!symbol)return
    this.setState({symbol:symbol},this.updateSeries)    
  }

  changeStrategy(strategy_name){
    if (!strategy_name)return
    this.setState({strategy_name:strategy_name},this.updateSeries)    
  }
  
  async updateSeries(){    
    var serie=await getQuotes(this.state.symbol,this.state.frequency,'stock');//getHistoSerie(); 
    if(!serie||!serie['y']||!serie['y'].values||serie['y'].values.length<2){    
      var df={strategy:this.state.strategy,symbol:this.state.symbol,frequency:this.state.frequency,showPoc:this.state.showPoc,...defaultState()};this.setState(df);return
    }   
    var strategy=strategies[this.state.strategy_name](serie);    
    var statement=strategy.computeStatements();
    console.log('new strategy',strategy)
    this.setState({strategy:strategy,serie:serie,statement:statement}) 
  }
  render(){
  return (
    <div className="App" style={{backgroundColor:'#f2f9fa',color:'white'}}>          
        <Menu changeStrategy={s=>this.changeStrategy(s)} kitchen={this.state.showPoc?'kitchen':null} toggleShowPoc={e=>this.setState({showPoc:!this.state.showPoc})} toggleShowBacktest={e=>this.setState({showBacktest:!this.state.showBacktest})}/>
        

{this.state.showPoc?<Poc/>:
this.state.showBacktest?<StrategyBoard strategy_name={this.state.strategy_name} strategy_description={this.state.strategy.description} showSymbol={(symbol)=>this.setState({showBacktest:false},()=>{this.changeSymbol(symbol)})}/>:
  <Container className="px-1" style={{marginTop:'56px'}} >  
        <Jumbotron className=" py-4" style={{backgroundColor:'#d1d1e0'}}>
          <Row >
          <Col className="d-flex justify-content-center bg-secondary">
            <div className="p-2">
            <div><small>Strategy: <span style={{color:'#ccf6e4',borderBottom:'1px solid #ccf6e4',cursor:'pointer'}} title={this.state.strategy.description} >{this.state.strategy.title}</span></small></div>
              <div><small>From: {utils.formatUnix(this.state.statement.start_date)}</small></div>
              <div><small>To: {utils.formatUnix(this.state.statement.end_date)}</small></div>
              <div><small>Duration: {utils.formatDays(this.state.statement.nbDays)}</small></div>
              </div>
            </Col>
            <Col className="d-flex justify-content-center bg-secondary">
              <div className="p-2">
              <div><small>ROI</small></div>
              <div><small>{utils.formatAmount(this.state.statement.profit)} {this.state.statement.currency}</small></div>
              <div><small>{(this.state.statement.roi*100).toFixed(2)} %</small></div>
              
              </div>
            </Col>
            
            <Col className="d-flex justify-content-center bg-secondary">
            <div className="p-2">
              <div><small>Roi p.a.</small></div>
              <div><small>{(this.state.statement.roi*36500/this.state.statement.nbDays).toFixed(2)} %</small></div>
              <div><small>Annualized</small></div>
              </div>
            </Col>
            <Col className="d-flex justify-content-center bg-secondary">
              <div className="p-2">
              <div><small>Buy and Hold</small></div>
              <div><small>{utils.formatAmount(this.state.statement.BH.profit)} {this.state.statement.currency}</small></div>
              <div>{(this.state.statement.BH.roi*100).toFixed(2)} %</div>
              
              </div>
            </Col>
          </Row> 
        </Jumbotron>
<Stocks changeSymbol={this.changeSymbol.bind(this)} changeFrequency={this.changeFrequency.bind(this)}/>
          <Card className="mt-4 p-3">
            <div  className="ochart mb-3">            
              <MyChart serie={this.state.serie} trades={this.state.statement.trades} />                
            </div>
          </Card>

          <Row className="mt-3 ">         
                <Col> 
                    <Summary title={'Gains'} data={utils.formatAmount(this.state.statement.gains)+' '+(this.state.statement.currency||'')} up={true} badge={(this.state.statement.gains/this.state.statement.initial_capital*100).toFixed(2)+'%'}/>
                </Col>  
                <Col>
                  <Summary title={'Losses'} data={utils.formatAmount(this.state.statement.losses)+' '+(this.state.statement.currency||'')} badge={(this.state.statement.losses/this.state.statement.initial_capital*100).toFixed(2)+'%'}/>
                </Col> 
                <Col>
                  <Summary title={'Max Gain'} data={utils.formatAmount(this.state.statement.maxGain)+' '+(this.state.statement.currency||'')}/>
                </Col>  
                <Col>
                  <Summary title={'Max Loss'} data={utils.formatAmount(this.state.statement.maxLoss)+' '+(this.state.statement.currency||'')}/>
                </Col>  
                <Col>
                  <Summary title={'# Wins'} data={this.state.statement.nbWins.toFixed()} up={true} badge={(this.state.statement.nbWins/(this.state.statement.nbTrades)*100).toFixed()+'%'}/>
                </Col>  
                <Col>
                  <Summary title={'# Losses'} data={this.state.statement.nbLosses.toFixed()} badge={(this.state.statement.nbLosses/(this.state.statement.nbTrades)*100).toFixed()+'%'}/>
                </Col> 
                <Col>                
                  <Pie wins_percent={this.state.statement.nbWins/(this.state.statement.nbTrades)*100} losses_percent={this.state.statement.nbLosses/(this.state.statement.nbTrades)*100}/>                
                </Col>                
          </Row> 

          <Row>  
            <Col>      
            <Card className="mt-4 p-3">
              <div className="">     
                <TradesBoard statement={this.state.statement} key={this.state.symbol+this.state.frequency+this.state.strategy.title} />       
              </div>
            </Card>
            </Col>
          </Row>
        
            </Container>
}
      
    </div>
  );
}}

export default App;
