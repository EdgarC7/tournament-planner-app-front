import { View, Text, TouchableOpacity } from 'react-native';

const ListHeading = ({ title, eyebrow }: ListHeadingProps) => {
  return (
    <View className="list-head">
      <View className="list-text">
        {eyebrow && <Text className="list-eyebrow">{eyebrow}</Text>}
        <Text className="list-title">{title}</Text>
      </View>

      <TouchableOpacity>
        <Text className="list-action-text">See All</Text>
      </TouchableOpacity>
    </View>
  );
};

export default ListHeading;
