import java.util.Scanner;
public class Main {
    public static void main(String[]args){
        Scanner sc=new Scanner(System.in);
        //System.out.println("enter the  no of items: ");
        //int item=sc.nextInt();
        Smartcant sm1=new Smartcant("dosa",20,45.0);
        Smartcant sm2=new Smartcant("idli",30,65.0);
        Smartcant sm3=new Smartcant("pulav",40,150.0);
        Smartcant sm4=new Smartcant("pongal",35,70.0);
        Smartcant sm5=new Smartcant("kesari bath",36,85.0);
        sm1.details();
        sm2.details();
        sm3.details();
        sm4.details();
        sm5.details();
        System.out.println("enter the total no of items u want to order ");
        int n=sc.nextInt();
        double totalbill=0;
        double gstbill=0.0;
        double finalbill=0.0;
        double gstamount=0.0;
        for(int i=0;i<n;i++){
            System.out.println("enter the name of the item :");
            String name=sc.next();
            System.out.println("enter the no of plates :");
            int qty=sc.nextInt();
            switch(name){
                case "dosa":
                    totalbill=sm1.bill(qty);
                    gstbill+=sm1.gst(qty);
                    break;
                case "idli":
                    totalbill=sm2.bill(qty);
                    gstbill=sm2.gst(qty);
                    break;
                case "pulav":
                    totalbill=sm3.bill(qty);
                    gstbill=sm3.gst(qty);
                    break;
                case "pongal":
                    totalbill=sm4.bill(qty);
                    gstbill=sm4.gst(qty);
                break;
                case "kesari bath":
                    totalbill=sm5.bill(qty);
                    gstbill=sm5.gst(qty);
                break;
                default:
                System.out.println("invalid id");
            }
            System.out.println("bill amount without gst is for "+name + "₹" +totalbill);
            System.out.println("gst amount for "+name+" is :" + "₹"+gstbill);
            System.out.println("total bill amount for "+name+" is :"+"₹"+(totalbill+gstbill) );
            finalbill+=totalbill;
            gstamount+=gstbill;
        }
        System.out.println("================================");
        System.out.println("final amount details:");
        System.out.println("food items ordered  "+n);
        System.out.println("total bill amount without gst is :"+"₹"+finalbill);
        System.out.println("total gst amount is :"+"₹"+gstamount);
        System.out.println("final bill amount with gst is :"+"₹"+(finalbill+gstamount));
    }
}
