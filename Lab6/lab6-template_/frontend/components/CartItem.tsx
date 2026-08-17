import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

// TODO: Define interfaces for CartItemData and CartItemProps
interface CartItemData{
    item_id:number;
    product_id:number;
    name:string;
    quantity:number;
    price:number;
    stock_quantity:number;
}

interface CartItemProps{
    item:CartItemData;
    onUpdateQuantity: (productId:number ,quantity:number)=> void;
}

const CartItem = ({ item, onUpdateQuantity }: any) => {
    return (
        <View style={styles.card}>
            {/* 
                TODO: Implement the CartItem UI
                
                Hints:
                1. Define and use styles (card, itemInfo, productName, etc.)
                2. Display product name and price
                3. Create a quantity control section with '-' and '+' buttons
                4. Use the onUpdateQuantity prop to handle quantity changes
                   - Decrease: Math.max(0, item.quantity - 1)
                   - Increase: item.quantity + 1
                5. Display the total for this item (price * quantity)
                   - Use toFixed(2) for formatting
            */}
            <View style={styles.itemInfo}>
                <Text style={styles.productName}>{item.name}</Text>
                <Text style={styles.price}>Price: ₹{item.price}</Text>
                {/* <Text style={styles.stock}>Stock: {item.stock_quantity}</Text> */}
            </View>

            <View style={styles.quantityContainer}>
                <TouchableOpacity
                style={styles.button}
                onPress={()=>
                    onUpdateQuantity(item.product_id,Math.max(0,item.quantity-1))
            }
            >
                 <Text style={styles.buttonText}>-</Text>
            </TouchableOpacity>
            <Text style={styles.quantity}>{item.quantity}</Text>

            <TouchableOpacity
            style={styles.button}
            onPress={() =>
            onUpdateQuantity(item.product_id, item.quantity + 1)
            }>
            
            <Text style={styles.buttonText}>+</Text>
            </TouchableOpacity>
        </View>
            <Text style={styles.total}>
            Total: ₹{(item.price * item.quantity).toFixed(2)}
            </Text>
        </View>
    );
};

// TODO: Define styles
const styles=StyleSheet.create({
    card:{
        padding:15,
        marginVertical:8,
        marginHorizontal:10,
        backgroundColor:'#fff',
        borderRadius:8,
        elevation:2,
    },
    itemInfo:{
        marginBottom:10,
    },
    productName:{
        fontSize:18,
        fontWeight:'bold',
    },
   price: {
    fontSize: 16,
    color: '#444',
    },

    stock: {
        fontSize: 14,
        color: 'gray',
    },
    quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },

  button: {
    backgroundColor: '#ddd',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
      buttonText: {
    fontSize: 18,
    fontWeight: 'bold',
     textAlign: 'right',
  },

  quantity: {
    marginHorizontal: 15,
    fontSize: 16,
     textAlign: 'right',
  },

  total: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: '600',
     textAlign: 'right',
  },
});
export default CartItem;
