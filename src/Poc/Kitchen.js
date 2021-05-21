import {Card,Badge,Row,Col} from 'react-bootstrap';
import './Kitchen.css'
export const Poc=props=>{
    var badgeStyle=props.up?{backgroundColor:'#ccf6e4',color:'#00864e'}:{backgroundColor:'#ffaea1',color:'red'}
    return(
 <div>

          {/* bradcam_area  */}
          <div className="bradcam_area bradcam_bg_1">
        <div className="container">
            <div className="row">
                <div className="col-8">
                    <div className="bradcam_text text-center mt-3">
                        <h3 className="mt-5">My delicious Recipes</h3>
                    </div>                   
                </div>
                <div className="col-2">
                <img src='./chef.jpg' style={{height:'200px'}} />
                </div>
            </div>
        </div>
    </div>


    {/* /bradcam_area  */}

  <div className="recepie_area plus_padding">
  <div className="container">
    <div className="row">
      <div className="col-xl-4 col-lg-4 col-md-6">
        <div className="single_recepie text-center">
          <div className="recepie_thumb">
            <img src="recpie_1.png" alt="" />
          </div>
          <h3>Egg Manchurian</h3>
          <span>Appetizer</span>
          <p>Time Needs: 25 Mins</p>
          <a href="#" className="line_btn">View Full Recipe</a>
        </div>
      </div>
      <div className="col-xl-4 col-lg-4 col-md-6">
        <div className="single_recepie text-center">
          <div className="recepie_thumb">
            <img src="recpie_2.png" alt="" />
          </div>
          <h3>Pure Vegetable Bowl</h3>
          <span>Appetizer</span>
          <p>Time Needs: 30 Mins</p>
          <a href="#" className="line_btn">View Full Recipe</a>
        </div>
      </div>
      <div className="col-xl-4 col-lg-4 col-md-6">
        <div className="single_recepie text-center">
          <div className="recepie_thumb">
            <img src="recpie_3.png" alt="" />
          </div>
          <h3>Egg Masala Ramen</h3>
          <span>Appetizer</span>
          <p>Time Needs: 20 Mins</p>
          <a href="#" className="line_btn">View Full Recipe</a>
        </div>
      </div>     
    </div>
  </div>
</div>


</div>

)}