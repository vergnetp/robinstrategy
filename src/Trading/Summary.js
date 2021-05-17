import {Card,Badge,Row,Col} from 'react-bootstrap';

export const Summary=props=>{
    var badgeStyle=props.up?{backgroundColor:'#ccf6e4',color:'#00864e'}:{backgroundColor:'#ffaea1',color:'red'}
    return(
<Card className="h-md-100" style={{color: '#5e6e82',height:'130px'}}>
    <Card.Header className="card-header pb-0" style={{borderBottom: '0',backgroundColor:'inherit'}}>
        <h6 className="mb-0 mt-2 d-flex align-items-center">{props.title}</h6>
    </Card.Header>
    <div className="d-flex align-items-end py-3 px-3">
        <Row className="flex-grow-1 ">
            <Col className="col">
                <div className="fs-6 font-weight-normal text-sans-serif text-600 line-height-1 mb-1">{props.data}</div>
                {props.badge?
                <Badge style={badgeStyle}  className="fs--2">{props.badge}</Badge>:
                <span>&nbsp;</span>
                }
            </Col>
        </Row>
    </div>
</Card>
)}
