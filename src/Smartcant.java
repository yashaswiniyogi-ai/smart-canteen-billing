public class Smartcant {
    String name;
    int id;
    double price;
    //double totalprice;
    Smartcant(String name,int id,double price){
        this.name=name;
        this.price=price;
        this.id=id;



    }
    void details(){
        System.out.println("NAME:"+name);
        System.out.println("ID: "+id);
        System.out.println("PRICE:"+price);
    }
    double bill(int no){
        return price*no;
    }
    double gst(int no){
        return 0.11*price*no;//11% gst
    }


    }


