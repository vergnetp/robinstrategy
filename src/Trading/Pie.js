import Highcharts from 'highcharts/highstock';
import HighchartsReact from 'highcharts-react-official';
import {Card,Badge,Row,Col} from 'react-bootstrap';

export const Pie=props=>{
    return(
        <Card className="h-md-100" style={{color: '#5e6e82',height:'130px'}}>
   
    <Card.Body className="d-flex align-items-end ">
        <Row className="flex-grow-1">
            <Col className="col">
            <HighchartsReact
            highcharts={Highcharts}
            constructorType={'chart'}
            options={{
            chart:{type:'pie',height:'98px',
            margin:[0, 0, 0, 0]
        },
            credits:
            {
                enabled: false
            },
            exporting:
            {
                enabled: false
            },
            title:{text:''},
            tooltip: {
                pointFormat: '{point.percentage:.1f}%'
            },
            accessibility: {
                point: {
                    valueSuffix: '%'
                }
            },
            plotOptions: {
                pie: {
                    allowPointSelect: true,
                    cursor: 'pointer',
                    dataLabels: {
                        enabled: false,
                        format: '',                       
                    },                    
                }
            },
            series: [{
                name: 'Wins vs Losses',
                colorByPoint: true,
                data: [{
                    name: 'Wins',
                    y: props.wins_percent,  
                    color:'#ccf6e4'                  
                }, {
                    name: 'Losses',
                    y: props.losses_percent,
                    color:'#ffaea1' //'#DF5353'
                }             
                ]}]
             }
            }
            />
            </Col>
        </Row>
    </Card.Body>
</Card>
       
    )
}