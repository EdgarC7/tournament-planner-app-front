import {View, Text, Image} from 'react-native';
import React from 'react';

const TourOverviewCards = ({icon, value, label, iconBG}: TourOverviewCardsProps) => {
    return(
        <View className="upcoming-card">
            <View className={`upcoming-icon ${iconBG}`}>
                <Image 
                    source={icon} 
                    className="sub-icon" 
                    resizeMode="contain"
                    style={{ width: 20, height: 20}}
                />
            </View>  
            <Text className="upcoming-value">{value}</Text>
            <Text 
                className="upcoming-meta" 
                numberOfLines={2}
            >
                {label}
            </Text>
        </View>
    )
}

export default TourOverviewCards;